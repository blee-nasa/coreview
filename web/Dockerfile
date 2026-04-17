FROM oven/bun AS bun

WORKDIR /react

COPY react/package.json react/bun.lock ./
RUN bun install

COPY react/ .
COPY CHANGELOG.md /CHANGELOG.md
COPY package.json /package.json
RUN bun run build

FROM ruby:3.1.1

RUN apt update && apt install -y nodejs

WORKDIR /web

COPY web/Gemfile* .

RUN bundle install

COPY web/ .

COPY --from=bun /web/app/assets/javascripts/react-bundle.js \
  /react-bundle/react-bundle.js

RUN cp /react-bundle/react-bundle.js app/assets/javascripts/react-bundle.js
RUN bundle exec rails assets:precompile

COPY web/docker.entrypoint.sh /usr/bin/entrypoint.sh
RUN chmod +x /usr/bin/entrypoint.sh

EXPOSE 3000

ENTRYPOINT [ "entrypoint.sh" ]
CMD [ "sh", "-c", "rm -f tmp/pids/server.pid && rails s -b 0.0.0.0" ]
