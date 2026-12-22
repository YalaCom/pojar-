import { sqliteTable, text, integer, primaryKey, unique } from 'drizzle-orm/sqlite-core';
export const members=sqliteTable('members',{
 id:integer().primaryKey(), uid:text().unique().notNull(), nick:text().notNull(), handle:text().notNull().unique(),
 avatar:integer().notNull().default(0), rim:integer().notNull().default(0), border:integer().notNull().default(0), emblem:integer().notNull().default(0)
});
export const duty=sqliteTable('duty',{
 season:text().notNull(),who:integer().notNull(),joined:integer().notNull()
},t=>[primaryKey({columns:[t.season,t.who]})]);
export const runs=sqliteTable('runs',{
 who:integer().primaryKey(),ticket:text().notNull(),job:integer().notNull(),since:integer().notNull()
});
export const wins=sqliteTable('wins',{
 day:text().notNull(),who:integer().notNull(),job:integer().notNull(),points:integer().notNull(),at:integer().notNull()
},t=>[primaryKey({columns:[t.day,t.who,t.job]})]);
export const prizes=sqliteTable('prizes',{
 season:text().primaryKey(),who:integer().notNull(),item:integer().notNull()
},t=>[unique().on(t.who,t.item)]);
