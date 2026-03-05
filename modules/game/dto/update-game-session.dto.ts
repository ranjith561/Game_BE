import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsInt, Min, IsEnum, IsObject } from 'class-validator';
import { GameSessionStatus } from '../entities/game-session.entity';

export class UpdateGameSessionDto {
  @ApiPropertyOptional({ enum: GameSessionStatus })
  @IsOptional()
  @IsEnum(GameSessionStatus)
  status?: GameSessionStatus;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  @Min(0)
  score?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsObject()
  metadata?: Record<string, any>;
}
