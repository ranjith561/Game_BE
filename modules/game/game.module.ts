import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { GameService } from './game.service';
import { GameController } from './game.controller';
import { GameSession } from './entities/game-session.entity';
import { Leaderboard } from './entities/leaderboard.entity';

@Module({
  imports: [TypeOrmModule.forFeature([GameSession, Leaderboard])],
  controllers: [GameController],
  providers: [GameService],
  exports: [GameService],
})
export class GameModule {}
