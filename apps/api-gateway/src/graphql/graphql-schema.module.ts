import { Module } from '@nestjs/common';
import { GraphQLModule } from '@nestjs/graphql';
import { MercuriusDriver, MercuriusDriverConfig } from '@nestjs/mercurius';
import { join } from 'path';

@Module({
  imports: [
    GraphQLModule.forRoot<MercuriusDriverConfig>({
      driver: MercuriusDriver,
      typePaths: [join(process.cwd(), 'apps/api-gateway/src/graphql/**/*.graphql')],
      definitions: {
        path: join(process.cwd(), 'apps/api-gateway/src/graphql/graphql.ts'),
        outputAs: 'interface',
      },
      resolverValidationOptions: {
        requireResolversForResolveType: false,
      },
      subscription: true,
      graphiql: process.env.NODE_ENV === 'development',
    }),
  ],
})
export class GraphQLSchemaModule {}
