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
    resources :authors, only: [:index]
    resources :documents, only: %i[index show new create update destroy] do
      get :dashboard, on: :collection
      get :archive, on: :collection
      post :approve, on: :member
      patch :redact, on: :member
      resources :revisions, only: %i[create update]
    end
    resources :document_types, only: [:index]
    resource :metadata, only: [:show]
    get 'docs', to: 'docs#show'
    get 'openapi.yaml', to: 'docs#spec', as: :openapi
    resources :subjects, only: [:index]
    resource :session, only: %i[show create destroy]
    resource :profile, only: %i[show update destroy]
    resources :invitations, only: %i[new create]
  end

  resources :users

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

  get '_', to: 'spa#index'
  get '_/*path', to: 'spa#index', format: false

  root to: 'documents#index'

  mount PdfjsViewer::Rails::Engine => '/pdfjs', as: 'pdfjs'
end
