FROM oven/bun AS bun

WORKDIR /apps/react

COPY apps/react/package.json apps/react/bun.lock ./
RUN bun install --ignore-scripts

COPY apps/react/ .
COPY CHANGELOG.md package.json /
RUN bun run build

FROM ruby:3.1.1

RUN apt update && apt install -y --no-install-recommends nodejs

WORKDIR /apps/rails

COPY apps/rails/Gemfile* .

RUN bundle install

COPY apps/rails/ .

COPY --from=bun /apps/rails/app/assets/javascripts/react-bundle.js \
  /react-bundle/react-bundle.js

RUN cp /react-bundle/react-bundle.js app/assets/javascripts/react-bundle.js

COPY apps/rails/docker.entrypoint.sh /usr/bin/entrypoint.sh
RUN chmod +x /usr/bin/entrypoint.sh

EXPOSE 3000

ENTRYPOINT [ "entrypoint.sh" ]
CMD [ "sh", "-c", "rm -f tmp/pids/server.pid && rails s -b 0.0.0.0" ]
