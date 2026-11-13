FROM oven/bun AS bun

WORKDIR /apps/react

COPY apps/react/package.json apps/react/bun.lock ./
RUN bun install --ignore-scripts

COPY apps/react/ .
COPY apps/rails/CHANGELOG.md /apps/rails/
COPY package.json /
RUN bun run build

FROM oven/bun AS spa

WORKDIR /apps/spa

COPY apps/spa/package.json apps/spa/bun.lock ./
RUN bun install --ignore-scripts

COPY apps/spa/ .
COPY api/ /api/
COPY package.json CHANGELOG.md /
RUN bun run build

FROM node:20-bullseye-slim AS node

FROM ruby:3.1.1

COPY --from=node /usr/local/bin/node /usr/local/bin/node
RUN node --version

WORKDIR /apps/rails

COPY apps/rails/Gemfile* .

RUN bundle install

COPY apps/rails/ .
RUN chmod +x bin/*

COPY api/ /api/

COPY --from=bun /apps/rails/app/assets/javascripts/react-bundle.js \
  /react-bundle/react-bundle.js

COPY --from=spa /apps/rails/public/spa /spa-bundle

RUN cp /react-bundle/react-bundle.js app/assets/javascripts/react-bundle.js \
  && rm -rf public/spa public/assets \
  && cp -r /spa-bundle public/spa

COPY apps/rails/docker.entrypoint.sh /usr/bin/entrypoint.sh
RUN chmod +x /usr/bin/entrypoint.sh

ENV RAILS_ENV=production

EXPOSE 3000

ENTRYPOINT [ "entrypoint.sh" ]
CMD [ "sh", "-c", "rm -f tmp/pids/server.pid && rails s -b 0.0.0.0" ]
