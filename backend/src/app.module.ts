import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module.js';
import { ResumeModule } from './resume/resume.module.js';
import { SettingsModule } from './settings/settings.module.js';
import { User } from './users/user.entity.js';
import { Resume } from './resume/resume.entity.js';
import { UserSettings } from './settings/user-settings.entity.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.get('DB_HOST', 'localhost'),
        port: config.get<number>('DB_PORT', 5432),
        username: config.get('DB_USER', 'postgres'),
        password: config.get('DB_PASSWORD', 'postgres'),
        database: config.get('DB_NAME', 'aicv'),
        entities: [User, Resume, UserSettings],
        synchronize: true,
      }),
      inject: [ConfigService],
    }),
    AuthModule,
    ResumeModule,
    SettingsModule,
  ],
})
export class AppModule {}
