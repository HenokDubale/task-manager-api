#!/usr/bin/env bash
set -e
npm install @nestjs/common @nestjs/core @nestjs/platform-express @nestjs/config \
  @nestjs/jwt @nestjs/passport @nestjs/throttler passport passport-jwt \
  bcrypt class-validator class-transformer helmet nodemailer reflect-metadata rxjs
npm install -D @nestjs/cli @nestjs/schematics typescript ts-node @types/node \
  @types/express @types/multer @types/passport-jwt @types/bcrypt @types/nodemailer
