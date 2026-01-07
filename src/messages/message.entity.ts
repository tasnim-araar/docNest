import { Entity, ObjectIdColumn, Column, CreateDateColumn } from 'typeorm';
import { ObjectId } from 'mongodb';@Entity()
export class Message {
  @ObjectIdColumn()
  id: ObjectId;

  @Column()
  content: string;

  @Column()
  status: string;

  @CreateDateColumn()
  date: Date;
}
