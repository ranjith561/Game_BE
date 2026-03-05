import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { GameSession, GameSessionStatus } from './entities/game-session.entity';
import { Leaderboard } from './entities/leaderboard.entity';
import { CreateGameSessionDto } from './dto/create-game-session.dto';
import { UpdateGameSessionDto } from './dto/update-game-session.dto';
import { User } from '../users/entities/user.entity';

@Injectable()
export class GameService {
  constructor(
    @InjectRepository(GameSession)
    private gameSessionRepository: Repository<GameSession>,
    @InjectRepository(Leaderboard)
    private leaderboardRepository: Repository<Leaderboard>,
  ) {}

  async createSession(userId: string, dto: CreateGameSessionDto): Promise<GameSession> {
    const session = this.gameSessionRepository.create({
      userId,
      level: dto.level ?? 1,
      metadata: dto.metadata,
      status: GameSessionStatus.WAITING,
    });
    return this.gameSessionRepository.save(session);
  }

  async startSession(sessionId: string, userId: string): Promise<GameSession> {
    const session = await this.findSessionOrFail(sessionId);
    this.ensureOwner(session, userId);
    session.status = GameSessionStatus.IN_PROGRESS;
    session.startedAt = new Date();
    return this.gameSessionRepository.save(session);
  }

  async updateSession(
    sessionId: string,
    userId: string,
    dto: UpdateGameSessionDto,
  ): Promise<GameSession> {
    const session = await this.findSessionOrFail(sessionId);
    this.ensureOwner(session, userId);
    Object.assign(session, dto);
    return this.gameSessionRepository.save(session);
  }

  async endSession(sessionId: string, userId: string, score: number): Promise<GameSession> {
    const session = await this.findSessionOrFail(sessionId);
    this.ensureOwner(session, userId);
    session.status = GameSessionStatus.COMPLETED;
    session.score = score;
    session.endedAt = new Date();
    const saved = await this.gameSessionRepository.save(session);
    await this.updateLeaderboard(userId, score);
    return saved;
  }

  async getUserSessions(userId: string): Promise<GameSession[]> {
    return this.gameSessionRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
  }

  async getLeaderboard(limit = 10): Promise<Leaderboard[]> {
    return this.leaderboardRepository.find({
      order: { score: 'DESC' },
      take: limit,
      relations: ['user'],
    });
  }

  private async findSessionOrFail(id: string): Promise<GameSession> {
    const session = await this.gameSessionRepository.findOne({ where: { id } });
    if (!session) throw new NotFoundException(`Game session #${id} not found`);
    return session;
  }

  private ensureOwner(session: GameSession, userId: string): void {
    if (session.userId !== userId) throw new ForbiddenException('Access denied');
  }

  private async updateLeaderboard(userId: string, score: number): Promise<void> {
    let entry = await this.leaderboardRepository.findOne({ where: { userId } });
    if (!entry) {
      entry = this.leaderboardRepository.create({ userId, score });
    } else if (score > entry.score) {
      entry.score = score;
    }
    await this.leaderboardRepository.save(entry);
  }
}
