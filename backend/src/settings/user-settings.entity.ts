import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  UpdateDateColumn,
  OneToOne,
  JoinColumn,
} from 'typeorm';
import { User } from '../users/user.entity.js';

@Entity('user_settings')
export class UserSettings {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'text', nullable: true })
  defaultResumeFileName: string | null;

  @Column({ type: 'text', nullable: true })
  defaultResumeText: string | null;

  @Column({ type: 'text', nullable: true })
  defaultResumePdfData: string | null;

  @UpdateDateColumn()
  updatedAt: Date;

  @OneToOne(() => User, { onDelete: 'CASCADE', eager: false })
  @JoinColumn()
  user: User;
}
