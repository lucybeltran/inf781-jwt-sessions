import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './users/user.entity';
import { RefreshToken } from './auth/refresh-token.entity';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';

@Module({
 imports: [
 ConfigModule.forRoot({ isGlobal: true }),
 TypeOrmModule.forRoot({
 type: 'postgres',
 host: process.env.DATABASE_HOST,
 port: parseInt(process.env.DATABASE_PORT!, 10),
 username: process.env.DATABASE_USER,
 password: process.env.DATABASE_PASSWORD,
 database: process.env.DATABASE_NAME,
 entities: [User, RefreshToken],
 synchronize: true,
 }),
 //falta los modulos
 UsersModule,
 AuthModule,
 ],
})
export class AppModule {}
