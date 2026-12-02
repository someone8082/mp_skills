import {mkdir, writeFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {mathSubjects, mathPromptContext} from '../src/math-prompts.mjs'

if (process.argv.length !== 3) throw new Error('Usage: node export-math-prompts.mjs <subject-directory>')
const directory = resolve(process.argv[2])
await mkdir(directory, {recursive:true})
for (const [subject, topic] of Object.entries(mathSubjects)) {
  const markdown = [
    `# ${topic.label}补充词`,
    '与一个主入口一起使用，只复制下面正文。数学解题核验适用于文字题解与图解。数学图解核验仅在制作图解时使用。',
    `\`\`\`text\n${mathPromptContext(subject, [], 'diagram')}\n\`\`\``,
  ].join('\n\n') + '\n'
  await writeFile(resolve(directory, topic.file), markdown, 'utf8')
}
console.log(JSON.stringify({ok:true, subjects:Object.keys(mathSubjects), directory}))
