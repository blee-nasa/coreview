FROM ruby:3.1.1

RUN apt update && apt install -y nodejs

WORKDIR /web

COPY Gemfile* .

RUN bundle install

COPY . .

RUN bundle exec rails assets:precompile

COPY docker.entrypoint.sh /usr/bin/entrypoint.sh
RUN chmod +x /usr/bin/entrypoint.sh

EXPOSE 3000

ENTRYPOINT [ "entrypoint.sh" ]
CMD [ "rails", "s", "-b", "0.0.0.0" ]
