class StaticPagesController < ApplicationController

    def change_log
        require "rexml/document"
        file = File.new('public/changelog.xml' )
        @doc = REXML::Document.new file
    end

end
