import { Entity, Column } from 'typeorm';
import { BaseEntity } from '@palki/database';

export enum MatchStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
}

@Entity('matches')
export class Match extends BaseEntity {
  @Column()
  requesterId: string;

  @Column()
  targetId: string;

  @Column({ type: 'enum', enum: MatchStatus, default: MatchStatus.PENDING })
  status: MatchStatus;
}
