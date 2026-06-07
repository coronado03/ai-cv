import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from '../users/user.entity.js';

@Entity('resumes')
export class Resume {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('text')
  originalText: string;

  @Column('text')
  jobDescription: string;

  @Column({ type: 'text', nullable: true })
  aiOutput: string | null;

  @Column({ type: 'text', nullable: true })
  pdfData: string | null;

  @CreateDateColumn()
  createdAt: Date;

  @ManyToOne(() => User, { onDelete: 'CASCADE', eager: false })
  @JoinColumn()
  user: User;
}
