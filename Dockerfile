FROM ruby

RUN apt update && apt install -y nodejs sqlite3 libsqlite3-dev

WORKDIR /rails

COPY . .

RUN bundle install

RUN bundle exec rake db:create
RUN bundle exec rake db:schema:load

EXPOSE 3000

CMD [ "rails", "s", "-b", "0.0.0.0" ]
