// 生成器与离线浏览器使用同一套投影、可见棱和标注坐标。
export function spatialFrame(scene, view, fold = 90) {
  const radians = Math.PI / 180;
  const a = view[0] * radians;
  const e = view[1] * radians;
  const sinA = Math.sin(a), cosA = Math.cos(a);
  const sinE = Math.sin(e), cosE = Math.cos(e);
  const patches = { ...scene.points };
  if (scene.fold) patches["P′"] = [0, Math.cos(fold * radians), Math.sin(fold * radians)];
  const [cx, cy, cz] = scene.center;
  const [ox, oy] = scene.origin;
  function project([x, y, z]) {
    const u = x - cx, v = y - cy, w = z - cz;
    return [
      ox + scene.scale * (u * cosA - v * sinA),
      oy + scene.scale * ((u * sinA + v * cosA) * sinE - w * cosE),
    ];
  }
  const points = Object.fromEntries(Object.entries(patches).map(([name, point]) => [name, project(point)]));
  const cameraSide = [sinA * cosE, cosA * cosE, sinE];
  const paths = scene.paths.map(path => {
    const vertices = path.points.map(point => typeof point === 'string' ? points[point] : project(point));
    const hidden = path.faces && path.faces.every(([axis, sign]) => cameraSide[axis] * sign <= 1e-8);
    return { vertices, style: hidden ? 'hidden' : path.style, closed: path.closed };
  });
  const segments = paths.flatMap(({ vertices, closed }) => {
    const ends = closed ? [...vertices.slice(1), vertices[0]] : vertices.slice(1);
    return ends.map((end, i) => [vertices[i], end]);
  });
  if (scene.radius) {
    const radius = scene.radius * scene.scale;
    const outline = Array.from({ length: 73 }, (_, i) => {
      const angle = i * Math.PI / 36;
      return [ox + radius * Math.cos(angle), oy + radius * Math.sin(angle)];
    });
    for (const [i, end] of outline.slice(1).entries()) segments.push([outline[i], end]);
  }
  const labels = {};
  const occupied = [];
  // 在点的周围找留白，先避开其他标签、点和实际投影线段。
  function hits(box, start, end) {
    let lower = 0, upper = 1;
    for (let axis = 0; axis < 2; axis++) {
      const delta = end[axis] - start[axis];
      if (Math.abs(delta) < 1e-8) {
        if (start[axis] < box[axis] || start[axis] > box[axis + 2]) return false;
        continue;
      }
      const t1 = (box[axis] - start[axis]) / delta;
      const t2 = (box[axis + 2] - start[axis]) / delta;
      lower = Math.max(lower, Math.min(t1, t2));
      upper = Math.min(upper, Math.max(t1, t2));
      if (lower > upper) return false;
    }
    return true;
  }
  for (const name of scene.labels) {
    const [x, y] = points[name];
    const base = Math.atan2(y - oy, x - ox);
    const halfWidth = name.length * 7.5 + 4, halfHeight = 15;
    let position;
    // 候选按「近处避线 → 近处压线（文字有纸色描边，压在细线上仍可读）→ 远处避线」排序。
    // 若点落在多条线交汇处（如底面对角线交点），宁可让标签压线也不能甩到 60 单位外与引点失去对应。
    const plans = [[20, true], [20, false], [28, true], [28, false], [38, true], [38, false], [50, true], [65, true]];
    for (const [distance, avoidLines] of plans) {
      for (const step of [0, 1, -1, 2, -2, 3, -3, 4]) {
        const angle = base + step * Math.PI / 4;
        const px = x + Math.cos(angle) * distance;
        const py = y + Math.sin(angle) * distance;
        const box = [px - halfWidth, py - halfHeight, px + halfWidth, py + halfHeight];
        if (box[0] < 4 || box[1] < 4 || box[2] > scene.bounds[0] - 4 || box[3] > scene.bounds[1] - 4) continue;
        if (occupied.some(b => b[0] < box[2] && box[0] < b[2] && b[1] < box[3] && box[1] < b[3])) continue;
        if (avoidLines && segments.some(([start, end]) => hits(box, start, end))) continue;
        labels[name] = [px, py];
        occupied.push(box);
        position = true;
        break;
      }
      if (position) break;
    }
    if (!position) labels[name] = [x, y - 20];
  }
  return { points, paths, labels };
}

export function mountSpatialViews(project) {
  for (const svg of document.querySelectorAll('svg[data-spatial-view]')) {
    const scene = JSON.parse(svg.querySelector('metadata').textContent);
    const paths = [...svg.querySelectorAll('[data-space-path]')];
    const dots = [...svg.querySelectorAll('[data-space-dot]')];
    const labels = [...svg.querySelectorAll('[data-space-label]')];
    const initial = scene.view;
    let view = [...initial], fold = 90, pointer;
    const setPosition = (node, [x, y], first, second) => {
      node.setAttribute(first, x.toFixed(2));
      node.setAttribute(second, y.toFixed(2));
    };
    function draw(angles = view, foldAngle = fold) {
      const frame = project(scene, angles, foldAngle);
      for (const [i, node] of paths.entries()) {
        const path = frame.paths[i];
        node.setAttribute('class', 'space-' + path.style);
        node.setAttribute('points', path.vertices.map(p => p.map(v => v.toFixed(2)).join(',')).join(' '));
      }
      for (const node of dots) setPosition(node, frame.points[node.dataset.spaceDot], 'cx', 'cy');
      for (const node of labels) setPosition(node, frame.labels[node.dataset.spaceLabel], 'x', 'y');
    }
    function turn(dx, dy) {
      view[0] = (view[0] + dx) % 360;
      view[1] = Math.max(-85, Math.min(85, view[1] + dy));
      draw();
    }
    const figure = svg.closest('figure');
    const controls = document.createElement('div');
    controls.className = 'spatial-controls';
    const help = document.createElement('span');
    help.id = svg.id + '-help';
    help.textContent = '拖动旋转，或聚焦图形后使用方向键';
    controls.append(help);
    function button(label, action) {
      const control = document.createElement('button');
      control.type = 'button';
      control.textContent = label;
      control.addEventListener('click', action);
      controls.append(control);
    }
    let slider, angleLabel;
    button('复位', () => {
      view = [...initial];
      fold = 90;
      if (slider) { slider.value = fold; angleLabel.textContent = fold + '°'; }
      draw();
    });
    if (scene.sectionView) button('正视截面', () => { view = [...scene.sectionView]; draw(); });
    if (scene.fold) {
      const label = document.createElement('label');
      label.append('翻折角 ');
      slider = document.createElement('input');
      slider.type = 'range'; slider.min = 0; slider.max = 90; slider.value = fold;
      slider.setAttribute('aria-label', '翻折角（度）');
      angleLabel = document.createElement('output');
      angleLabel.textContent = fold + '°';
      label.append(slider, angleLabel);
      controls.append(label);
      slider.addEventListener('input', () => {
        fold = Number(slider.value);
        angleLabel.textContent = fold + '°';
        draw();
      });
    }
    figure.insertBefore(controls, figure.querySelector('figcaption'));
    svg.setAttribute('tabindex', '0');
    svg.setAttribute('aria-describedby', help.id);
    svg.addEventListener('keydown', event => {
      const delta = {ArrowLeft: [-8, 0], ArrowRight: [8, 0], ArrowUp: [0, 8], ArrowDown: [0, -8]}[event.key];
      if (delta) { event.preventDefault(); turn(...delta); }
    });
    svg.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0) return;
      pointer = { id: event.pointerId, x: event.clientX, y: event.clientY };
      svg.setPointerCapture(event.pointerId);
    });
    svg.addEventListener('pointermove', event => {
      if (!pointer || event.pointerId !== pointer.id) return;
      turn((event.clientX - pointer.x) * 0.55, (pointer.y - event.clientY) * 0.55);
      pointer.x = event.clientX;
      pointer.y = event.clientY;
    });
    svg.addEventListener('lostpointercapture', () => { pointer = undefined; });
    window.addEventListener('beforeprint', () => draw(initial, 90));
    window.addEventListener('afterprint', () => draw());
  }
}
