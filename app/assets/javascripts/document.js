jQuery(document).on('turbolinks:load', function () {
  const authors = $('#authors');

  authors.on('cocoon:before-insert', function (e, el_to_add) {
    el_to_add.fadeIn(1000);
  });

  authors.on('cocoon:after-insert', function (e, added_el) {
    added_el.effect('highlight', {}, 500);

    // ✅ Use .find('option:selected') instead of .filter(':selected')
    const selectedVal = $('#document_my_select').find('option:selected').val();

    if (selectedVal) {
      const substrings = selectedVal.split(';');
      const [name, affiliation, extension, email] = substrings;

      const inputs = $(added_el).find('input');

      // ✅ Only set values if inputs exist
      if (inputs.length >= 4) {
        $(inputs[0]).val(name);
        $(inputs[1]).val(affiliation);
        $(inputs[2]).val(extension);
        $(inputs[3]).val(email);
      }

      // ✅ Reset select menu
      $('#document_my_select').prop('selectedIndex', 0);
    }
  });

  authors.on('cocoon:before-remove', function (e, el_to_remove) {
    $(this).data('remove-timeout', 1000);
    el_to_remove.fadeOut(1000);
  });
});
