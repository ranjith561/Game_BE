import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Body,
  UseGuards,
  ParseUUIDPipe,
  Query,
  ParseIntPipe,
  DefaultValuePipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { GameService } from './game.service';
import { CreateGameSessionDto } from './dto/create-game-session.dto';
import { UpdateGameSessionDto } from './dto/update-game-session.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { User } from '../users/entities/user.entity';

@ApiTags('Game')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('game')
export class GameController {
  constructor(private readonly gameService: GameService) {}

  @Post('sessions')
  @ApiOperation({ summary: 'Create a new game session' })
  createSession(@CurrentUser() user: User, @Body() dto: CreateGameSessionDto) {
    return this.gameService.createSession(user.id, dto);
  }

  @Post('sessions/:id/start')
  @ApiOperation({ summary: 'Start a game session' })
  startSession(@Param('id', ParseUUIDPipe) id: string, @CurrentUser() user: User) {
    return this.gameService.startSession(id, user.id);
  }

  @Patch('sessions/:id')
  @ApiOperation({ summary: 'Update game session' })
  updateSession(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: User,
    @Body() dto: UpdateGameSessionDto,
  ) {
    return this.gameService.updateSession(id, user.id, dto);
  }

  @Post('sessions/:id/end')
  @ApiOperation({ summary: 'End a game session with final score' })
  endSession(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: User,
    @Body('score', ParseIntPipe) score: number,
  ) {
    return this.gameService.endSession(id, user.id, score);
  }

  @Get('sessions')
  @ApiOperation({ summary: 'Get my game sessions' })
  getUserSessions(@CurrentUser() user: User) {
    return this.gameService.getUserSessions(user.id);
  }

  @Get('leaderboard')
  @ApiOperation({ summary: 'Get global leaderboard' })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  getLeaderboard(@Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number) {
    return this.gameService.getLeaderboard(limit);
  }
}
