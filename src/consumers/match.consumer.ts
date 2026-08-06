import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Match, MatchStatus } from '../entities/match.entity';

@Injectable()
export class MatchConsumer {
  constructor(
    @InjectRepository(Match) private readonly matchRepo: Repository<Match>,
  ) {}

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
    
    const matches = await this.matchRepo.find({ where });
    
    // Get user details for each match by querying the users table directly
    const userIds = [...new Set(matches.flatMap(m => [m.requesterId, m.targetId]).filter(Boolean))];
    
    let users: any[] = [];
    if (userIds.length > 0) {
      users = await this.matchRepo.query(
        `SELECT id, name, email FROM users WHERE id = ANY($1)`,
        [userIds]
      );
    }
    
    const userMap: Record<string, any> = {};
    users.forEach(u => { userMap[u.id] = u; });

    return matches.map(m => ({
      id: m.id,
      requesterId: m.requesterId,
      targetId: m.targetId,
      status: m.status,
      createdAt: m.createdAt,
      updatedAt: m.updatedAt,
      requester: userMap[m.requesterId] || null,
      target: userMap[m.targetId] || null,
    }));
  }
}
