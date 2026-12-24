import {sqliteTable,text,integer,primaryKey} from 'drizzle-orm/sqlite-core'
export const polls=sqliteTable('polls',{
 id:text().primaryKey(),owner:text().notNull(),title:text().notNull(),category:integer().notNull(),
 price:text().notNull(),note:text().notNull(),created:integer().notNull()
})
export const votes=sqliteTable('votes',{
 poll:text().notNull().references(()=>polls.id,{onDelete:'cascade'}), voter:text().notNull(), rating:integer().notNull()
},t=>[primaryKey({columns:[t.poll,t.voter]})])
