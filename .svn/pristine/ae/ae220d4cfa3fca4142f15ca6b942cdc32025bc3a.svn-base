$(document).on('turbolinks:load', function () {
  $('#subjects-list').sortable({
    axis: 'y',
    handle: '.handle',         // only drag from .handle elements
    cancel: '.best_in_place',  // don’t drag on editable fields
    update: function () {
      const url = $(this).data('update-url');
      const serialized = $(this).sortable('serialize');
      $.post(url, serialized);
    }
  });
});
