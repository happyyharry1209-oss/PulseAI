import { collect, readDatabase } from './collect'
const db = await collect(readDatabase())
console.table(db.sources.map(({ name, count, success }) => ({ name, count, success })))
console.log(db.items.length + ' articles')
