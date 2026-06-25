import { Module } from '@nestjs/common';
import { ConfigModule } from '@palki/config';
import { LoggerModule } from '@palki/logger';
import { DatabaseModule } from '@palki/database';
import { KafkaConsumerService, KafkaProducerService } from '@palki/messaging';
import { MessageSignerService } from '@palki/messaging';
import { Match } from './entities/match.entity';
import { MatchConsumer } from './consumers/match.consumer';

@Module({
  imports: [ConfigModule, LoggerModule, DatabaseModule.forRoot([Match])],
  providers: [KafkaConsumerService, KafkaProducerService, MessageSignerService, MatchConsumer],
})
export class AppModule {}
