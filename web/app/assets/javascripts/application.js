// This is a manifest file that'll be compiled into application.js, which will include all the files
// listed below.
//
// Any JavaScript/Coffee file within this directory, lib/assets/javascripts, vendor/assets/javascripts,
// or vendor/assets/javascripts of plugins, if any, can be referenced here using a relative path.
//
// It's not advisable to add code directly here, but if you do, it'll appear at the bottom of the
// compiled file.
//
// Read Sprockets README (https://github.com/sstephenson/sprockets#sprockets-directives) for details
// about supported directives.
//
//= require react
//= require_tree ./components
//= require jquery3
//= require popper
//= require bootstrap-sprockets
//= require jquery_ujs
//= require jquery-ui/widgets/sortable
//= require rails_sortable
//= require jquery-ui/effects/effect-highlight
//= require cocoon
//= require turbolinks
//= require react_ujs
//= require best_in_place
//= require_tree .

$(document).on('turbolinks:load', function () {
    $('.best_in_place').best_in_place();
    $('[data-toggle="tooltip"]').tooltip(); // Optional
});

$('a[data-popup]').on('click', function (e) { window.open($(this).attr('href')); e.preventDefault(); });