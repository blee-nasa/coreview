# frozen_string_literal: true

Rails.application.routes.draw do
  devise_for :user,
             controllers: { confirmations: 'confirmations', invitations: 'invitations', registrations: 'registrations',
                            sessions: 'users/sessions', omniauth_callbacks: 'users/omniauth_callbacks' }

  devise_scope :user do
    put 'user/confirmation', to: 'confirmations#update'
    get 'auth', to: 'users/omniauth_callbacks#openid_connect'
  end

  get 'health', to: 'health#show'

  namespace :api do
    resources :authors, only: %i[index update destroy] do
      get :suggestions, on: :collection
      get :manage, on: :collection
    end
    resources :documents, only: %i[index show new create update destroy] do
      get :dashboard, on: :collection
      get :archive, on: :collection
      get :import_sources, on: :collection
      get :assignable, on: :collection
      post :approve, on: :member
      patch :redact, on: :member
      resources :revisions, only: %i[create update]
      resource :assignment, only: %i[show update]
    end
    resources :document_types, only: [:index]
    resource :metadata, only: [:show]
    get 'docs', to: 'docs#show'
    get 'openapi.yaml', to: 'docs#spec', as: :openapi
    resources :subjects, only: %i[index create update destroy] do
      get :manage, on: :collection
      patch :sort, on: :collection
    end
    resource :session, only: %i[show create destroy]
    resource :welcome, only: [:update], controller: 'welcome'
    resource :settings, only: [:update], controller: 'settings'
    resource :profile, only: %i[show update destroy]
    resources :invitations, only: %i[new create]
    resources :users, only: %i[index update destroy]
    resources :groups, only: %i[index create update destroy]
  end

  # CoReview 2.0 pages for everyone except opted-out users, who fall through to the classic routes below.
  constraints(->(req) { !req.env['warden']&.user(:user)&.spa_opt_out }) do
    scope format: false, controller: 'spa', action: 'index' do
      get '/', as: nil
      get 'documents/:id(/edit)', as: nil, constraints: { id: /\d+/ }
      %w[active profile settings new archive invite changelog ui assign users authors subjects groups app-settings request].each { |page| get page, as: nil }
    end
  end

  # Classic equivalents of 2.0-only pages, for opted-out users. Relative targets keep the deployment prefix;
  # 302 because browsers cache 301s, which would outlive opting back in.
  scope format: false do
    {
      'active' => 'documents', 'profile' => 'user/edit', 'settings' => 'user/edit', 'new' => 'documents/new',
      'archive' => 'archived_docs', 'invite' => 'user/invitation/new', 'assign' => 'assignments'
    }.each { |page, target| get page, to: redirect(target, status: 302), as: nil }
    %w[ui authors app-settings request].each do |page|
      get page, to: redirect(status: 302) { |_params, req| "#{req.script_name}/" }, as: nil
    end
  end

  # Old /_/ links from before CoReview 2.0 moved to the root.
  get '_(/*path)', format: false, as: nil,
                   to: redirect { |params, req| [params[:path], req.query_string.presence].compact.join('?') }

  resources :users

  resource :spa_preference, only: [:update]

  resources :groups

  resources :managers

  resources :subjects do
    post :sort, on: :collection
  end

  resources :documents do
    resources :authors
    resources :attached_files do
      member do
        patch :tag
      end
    end
    member do
      get 'approve'
      get 'bypass'
      patch :redact
    end
  end

  resources :approved_docs do
    member do
      get 'dl_strives_form'
    end
  end

  resources :archived_docs, only: [:index]

  resources :assignments

  resources :static_pages

  get "/sandbox", to: "sandbox#index"

  get "/changelog", to: "changelog#index"

  root to: 'documents#index'

  mount PdfjsViewer::Rails::Engine => '/pdfjs', as: 'pdfjs'
end
