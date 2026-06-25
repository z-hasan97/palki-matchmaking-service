import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Match, MatchStatus } from '../entities/match.entity';

@Injectable()
export class MatchConsumer {
  constructor(@InjectRepository(Match) private readonly matchRepo: Repository<Match>) {}

  async handle(payload: any) {
    const data = payload.payload || payload;
    
    if (data.action === 'request') {
      const match = this.matchRepo.create({ requesterId: data.requesterId, targetId: data.targetId, status: MatchStatus.PENDING });
      return this.matchRepo.save(match);
    }
    if (data.action === 'approve') {
      await this.matchRepo.update(data.id, { status: MatchStatus.APPROVED });
      return { status: 'APPROVED' };
    }
    if (data.action === 'reject') {
      await this.matchRepo.update(data.id, { status: MatchStatus.REJECTED });
      return { status: 'REJECTED' };
    }
    return this.matchRepo.find();
  }
}
