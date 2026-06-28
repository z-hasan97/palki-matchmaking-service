import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Match, MatchStatus } from '../entities/match.entity';

@Injectable()
export class MatchConsumer {
  constructor(@InjectRepository(Match) private readonly matchRepo: Repository<Match>) {}

  async handle(payload: any) {
    const roles = payload.roles || [];
    const userId = payload.userId || null;
    const data = payload.payload || payload;

    if (data.action === 'request') {
      const match = this.matchRepo.create({ requesterId: data.requesterId || userId, targetId: data.targetId, status: MatchStatus.PENDING });
      const saved = await this.matchRepo.save(match);
      return { 'match-id': (saved as any).id, 'match-status': 'PENDING' };
    }
    if (data.action === 'approve') {
      await this.matchRepo.update(data.id, { status: MatchStatus.APPROVED } as any);
      return { 'match-status': 'APPROVED' };
    }
    if (data.action === 'reject') {
      await this.matchRepo.update(data.id, { status: MatchStatus.REJECTED } as any);
      return { 'match-status': 'REJECTED' };
    }

    const where: any = {};
    if (!roles.includes('ADMIN') && userId) {
      where.requesterId = userId;
    }
    return this.matchRepo.find({ where });
  }
}