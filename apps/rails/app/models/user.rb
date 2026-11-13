# frozen_string_literal: true

# User model represents user pf the website
class User < ApplicationRecord
  # module defined by the translate_enum gem
  include TranslateEnum

  rolify

  has_many :documents
  has_many :managers
  has_many :groups, through: :managers

  scope :except_id, ->(id) { where('id != ?', id) }
  scope :active, -> { where(active: true) }

  # Include default devise modules. Others available are:
  # :confirmable, :lockable, :timeoutable and :omniauthable
  devise :invitable, :database_authenticatable, :registerable,
         :recoverable, :rememberable, :trackable, :validatable,
         :omniauthable, omniauth_providers: [:openid_connect]

  attr_reader :raw_invitation_token

  def dismiss_welcome!
    dismissed_at = Time.current
    self.class.where(id: id, welcome_dismissed_at: nil)
        .update_all(welcome_dismissed_at: dismissed_at, updated_at: dismissed_at)
    reload
  end

  def self.from_omniauth(auth)
    email = auth.info&.email.to_s.strip.downcase
    return if email.empty?

    find_by(email: email)
  end

  validates :name,
            presence: true,
            uniqueness: true,
            length: { minimum: 3, maximum: 40 }

  validates :email, presence: true, uniqueness: true

  validates :phone, :org, :affiliation, presence: true


  # Returns true only if user is branch manager
  def branch_mgmt?
    mgmt
  end

  # Returns true only if user is leader in one or more groups
  def group_leader?
    groups.count.positive?
  end

  # Returns true only if user is SRG leader
  def srg_mgmt?
    in_group?('SRG')
  end

  def metals_mgmt?
    in_group?('Metals Group')
  end

  def composites_mgmt?
    in_group?('Composites Group')
  end

  # Returns integer value from subject enm defined for dDocument Model
  # Used for scoping Documents that are managed by the group leader
  def subject_of_group_leader
    groups.first.subject.name
  end

  # Returns true if user is a branch manager or group leader
  def manages_documents?
    branch_mgmt? || group_leader?
  end

  def author?(doc)
    doc.authors.where(user_id: id).exists?
  end

  def alt_name
    return name if name.include?(',')

    arry = name.split
    arry.length.eql?(1) ? arry[0] : "#{arry[-1]}, #{arry[1]}"
  end

  private

  def in_group?(name)
    groups.each { |group| return true if group.name.eql?(name) }
    false
  end

end
