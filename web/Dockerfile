FROM ruby:3.1.1

RUN apt update && apt install -y nodejs

WORKDIR /web

COPY Gemfile* .

RUN bundle install

COPY . .

EXPOSE 3000

CMD [ "rails", "s", "-b", "0.0.0.0" ]
