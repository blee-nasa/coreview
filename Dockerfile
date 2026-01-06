FROM ruby

RUN apt update && apt install -y nodejs

WORKDIR /rails

COPY Gemfile* .

RUN bundle install

COPY . .

EXPOSE 3000

CMD [ "rails", "s", "-b", "0.0.0.0" ]
