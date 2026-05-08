require 'test_helper'

class UserActiveTest < ActiveSupport::TestCase
  test "active scope returns only active users" do
    assert_equal User.active.to_sql, User.where(active: true).to_sql
  end

  test "new users default to active" do
    user = User.new
    assert_equal true, user.active
  end
end
