namespace :pdf do
  require 'hexapdf'
  require HexaPDF.data_dir + '/cert/demo_cert.rb'
  include HexaPDF::Layout

  desc "TODO"

  task hello_world: :environment do
    doc = HexaPDF::Document.new
    page = doc.pages.add
    canvas = page.canvas
    canvas.font('Helvetica', size: 50).
      fill_color(0, 128, 255)
    canvas.text("Hello World", at: [150, 396])
    doc.write("hello-world.pdf")
  end

  task hello_world2: :environment do
    doc = HexaPDF::Document.open("NF1915_chrome.pdf")
    page1 = doc.pages[0]
    underlay_canvas = page1.canvas(type: :underlay)
    underlay_canvas.fill_color(50).
      rectangle(0, 0, page1.box.width, page1.box.height).
      fill
    overlay_canvas = page1.canvas(type: :overlay)
    overlay_canvas.fill_color(129, 192, 255).
      font('Helvetica', size: 50).
      save_graphics_state.
      translate(170, 330).rotate(30).
      text("Hello World", at: [0, 0]).
      restore_graphics_state.
      translate(170, 470).rotate(-30).
      text("Hello World", at: [0, 0])

    form = doc.add({ Type: :XObject, Subtype: :Form, BBox: HexaPDF::Type::Page.media_box(:A4) })
    form_canvas = form.canvas
    form_canvas.
      fill_color(0, 102, 204).
      rectangle(0, 0, form.width, 50).
      rectangle(0, form.height - 50, form.width, 50).
      fill.
      fill_color(255).
      font('Helvetica', size: 30, style: :italic).
      text('Tutorial 2', at: [15, form.height - 35])

    front_page = doc.pages.insert(0)
    front_page.canvas.
      font('Helvetica', variant: :bold, size: 50).
      text("Tutorial 2", at: [100, 600]).
      font_size(30).text("Modifying a PDF Document", at: [100, 550]).
      fill_color(0, 102, 204).
      rectangle(0, front_page.box.height - 50, front_page.box.width, 50).
      rectangle(0, 0, front_page.box.width, 50).
      fill

    1.upto(10) do |number|
      canvas = doc.pages.add.canvas
      canvas.xobject(form, at: [0, 0])
      canvas.translate(70, 700).rotate(-55).
        fill_color(0, 128, 255).
        font('Helvetica', size: 90).
        text("Sample Page #{number}", at: [0, 0])
    end
    doc.write("modified.pdf")

  end
  task acro_form: :environment do

    doc = HexaPDF::Document.new
    page = doc.pages.add
    canvas = page.canvas

    canvas.font("Helvetica", size: 36)
    canvas.text("Form Example", at: [50, 750])
    form = doc.acro_form(create: true)

    canvas.font_size(16)
    canvas.text("Check boxes", at: [50, 650])
    [:check, :circle, :cross, :diamond, :square, :star].each_with_index do |symbol, index|
      cb = form.create_check_box("Checkbox #{index}")
      widget = cb.create_widget(page, Rect: [200 + 50 * index, 640, 240 + 50 * index, 680])
      widget.background_color(1 - 0.05 * index)
      widget.marker_style(style: symbol, color: [0.166 * index, 0, 1 - 0.166 * index],
                          size: 7 * index)
      cb.field_value = true
    end

    canvas.text("Radio buttons", at: [50, 550])
    rb = form.create_radio_button("Radio")
    [:check, :circle, :cross, :diamond, :square, :star].each_with_index do |symbol, index|
      widget = rb.create_widget(page, value: :"button#{index}",
                                Rect: [200 + 50 * index, 540, 240 + 50 * index, 580])
      widget.background_color(1 - 0.05 * index)
      widget.marker_style(style: symbol, color: [0.166 * index, 0, 1 - 0.166 * index],
                          size: 7 * index)
    end
    rb.field_value = :button0

    canvas.text("Text fields", at: [50, 480])

    canvas.text("Single line", at: [70, 450])
    tx = form.create_text_field("Single Line", font_size: 16)
    widget = tx.create_widget(page, Rect: [200, 445, 500, 465])
    tx.field_value = "A sample test string!"

    canvas.text("Multiline", at: [70, 420])
    tx = form.create_multiline_text_field("Multiline", font_size: 0, align: :right)
    widget = tx.create_widget(page, Rect: [200, 355, 500, 435])
    widget.border_style(color: 0, width: 1)
    tx.field_value = "A sample test string! " * 30 + "\nNew line\n\nAnother line"

    canvas.text("Password", at: [70, 330])
    tx = form.create_password_field("Password", font_size: 16)
    widget = tx.create_widget(page, Rect: [200, 325, 500, 345])

    canvas.text("File select", at: [70, 300])
    tx = form.create_file_select_field("File Select", font_size: 16)
    widget = tx.create_widget(page, Rect: [200, 295, 500, 315])
    tx.field_value = "path/to/file.pdf"

    canvas.text("Comb", at: [70, 270])
    tx = form.create_comb_text_field("Comb field", max_chars: 10, font_size: 16, align: :center)
    widget = tx.create_widget(page, Rect: [200, 250, 500, 285])
    widget.border_style(color: [30, 128, 0], width: 1)
    tx.field_value = 'Hello'

    canvas.text("Combo Box", at: [50, 200])
    cb = form.create_combo_box("Combo Box", font_size: 12, editable: true,
                               option_items: ['Value 1', 'Another value', 'Choose me!'])
    widget = cb.create_widget(page, Rect: [200, 180, 500, 215])
    widget.border_style(width: 1)
    cb.field_value = 'Another value'

    canvas.text("List Box", at: [50, 150])
    lb = form.create_list_box("List Box", font_size: 15, align: :center, multi_select: true,
                              option_items: 1.upto(7).map { |i| "Value #{i}" })
    widget = lb.create_widget(page, Rect: [200, 80, 500, 165])
    widget.border_style(width: 1)
    lb.list_box_top_index = 1
    lb.field_value = ['Value 6', 'Value 2']

    doc.write('acro_form.pdf', optimize: true)
  end

  task acro_form_js: :environment do
    doc = HexaPDF::Document.new
    page = doc.pages.add
    canvas = page.canvas

    canvas.font("Helvetica", size: 36)
    canvas.text("AcroForm JavaScript Actions ", at: [50, 750])
    form = doc.acro_form(create: true)

    canvas.font_size(16)

    canvas.text("Value format actions", at: [50, 650])

    canvas.text("Number format", at: [70, 620])
    tx = form.create_text_field("Number_Format", font_size: 16)
    tx.set_format_action(:number, decimals: 2, separator_style: :comma)
    widget = tx.create_widget(page, Rect: [200, 615, 500, 635])
    tx.field_value = "1234567.898"

    canvas.text("Calculate actions", at: [50, 570])

    canvas.text("Source fields", at: [70, 540])
    canvas.text("a:", at: [200, 540])
    tx = form.create_text_field("a", font_size: 16)
    tx.set_format_action(:number, decimals: 2)
    widget = tx.create_widget(page, Rect: [220, 535, 280, 555])
    tx.field_value = "10,50"
    canvas.text("b:", at: [310, 540])
    tx = form.create_text_field("b", font_size: 16)
    tx.set_format_action(:number, decimals: 2)
    widget = tx.create_widget(page, Rect: [330, 535, 390, 555])
    tx.field_value = "20,60"
    canvas.text("c:", at: [420, 540])
    tx = form.create_text_field("c", font_size: 16)
    tx.set_format_action(:number, decimals: 2)
    widget = tx.create_widget(page, Rect: [440, 535, 500, 555])
    tx.field_value = "30,70"

    canvas.text("Predefined", at: [70, 510])
    canvas.text("Sum", at: [90, 480])
    tx = form.create_text_field("sum", font_size: 16)
    tx.set_format_action(:number, decimals: 2)
    tx.set_calculate_action(:sum, fields: ['a', 'b', 'c'])
    tx.flag(:read_only)
    widget = tx.create_widget(page, Rect: [310, 475, 500, 495])
    canvas.text("Average", at: [90, 450])
    tx = form.create_text_field("average", font_size: 16)
    tx.set_format_action(:number, decimals: 2)
    tx.set_calculate_action(:average, fields: ['a', 'b', 'c'])
    tx.flag(:read_only)
    widget = tx.create_widget(page, Rect: [310, 445, 500, 465])
    canvas.text("Product", at: [90, 420])
    tx = form.create_text_field("product", font_size: 16)
    tx.set_format_action(:number, decimals: 2)
    tx.set_calculate_action(:product, fields: ['a', 'b', 'c'])
    tx.flag(:read_only)
    widget = tx.create_widget(page, Rect: [310, 415, 500, 435])
    canvas.text("Minimum", at: [90, 390])
    tx = form.create_text_field("min", font_size: 16)
    tx.set_format_action(:number, decimals: 2)
    tx.set_calculate_action(:min, fields: ['a', 'b', 'c'])
    tx.flag(:read_only)
    widget = tx.create_widget(page, Rect: [310, 385, 500, 405])
    canvas.text("Maximum", at: [90, 360])
    tx = form.create_text_field("max", font_size: 16)
    tx.set_format_action(:number, decimals: 2)
    tx.set_calculate_action(:max, fields: ['a', 'b', 'c'])
    tx.flag(:read_only)
    widget = tx.create_widget(page, Rect: [310, 355, 500, 375])

    canvas.text("Simplified Field Notation", at: [70, 330])
    canvas.text("a + b + c", at: [90, 300])
    tx = form.create_text_field("sfn1", font_size: 16)
    tx.set_format_action(:number, decimals: 2)
    tx.set_calculate_action(:sfn, fields: "a + b + c")
    tx.flag(:read_only)
    widget = tx.create_widget(page, Rect: [310, 295, 500, 315])
    canvas.text("(a + b)*(c - a) / b + 3.14", at: [90, 270])
    tx = form.create_text_field("sfn2", font_size: 16)
    tx.set_format_action(:number, decimals: 2)
    tx.set_calculate_action(:sfn, fields: "(a + b)*(c - a) / b + 3.14")
    tx.flag(:read_only)
    widget = tx.create_widget(page, Rect: [310, 265, 500, 285])

    form.recalculate_fields

    doc.write('acro_form_java_script.pdf', optimize: true)
  end

  task digital_sig: :environment do
    require HexaPDF.data_dir + '/cert/demo_cert.rb'

=begin
    doc = if ARGV[0]
            HexaPDF::Document.open(ARGV[0])
          else
            HexaPDF::Document.new.pages.add.document
          end
=end
    doc =
      doc.sign("digital-signatures.pdf",
               reason: 'Some reason',
               certificate: HexaPDF.demo_cert.cert,
               key: HexaPDF.demo_cert.key,
               certificate_chain: [HexaPDF.demo_cert.sub_ca,
                                   HexaPDF.demo_cert.root_ca])
  end

  task single_sign: :environment do
    doc = if ARGV[0]
            HexaPDF::Document.open(ARGV[0])
          else
            HexaPDF::Document.new.tap do |hpdoc|
              hpdoc.pages.add(:A6, orientation: :landscape).canvas.
                font('Helvetica', size: 18).
                text('Digital Signature Test - Single Signature', at: [10, 150])
            end
          end
    doc.sign("signed.pdf", reason: 'Some reason',
             certificate: HexaPDF.demo_cert.cert,
             key: HexaPDF.demo_cert.key,
             certificate_chain: [HexaPDF.demo_cert.sub_ca,
                                 HexaPDF.demo_cert.root_ca])
  end

  task single_sign_show: :environment do

    doc = if ARGV[0]
            HexaPDF::Document.open(ARGV[0])
          else
            HexaPDF::Document.new.tap do |hpdoc|
              hpdoc.pages.add(:A6, orientation: :landscape).canvas.
                font('Helvetica', size: 18).
                text('Digital Signature Test - Visual Appearance', at: [10, 150])
            end
          end

    sig_field = doc.acro_form(create: true).create_signature_field('signature')
    widget = sig_field.create_widget(doc.pages[0], Rect: [20, 20, 120, 120])
    widget.create_appearance.canvas.
      stroke_color("red").rectangle(1, 1, 99, 99).stroke.
      font("Helvetica", size: 10).
      text("Certified by signer", at: [10, 10])

    doc.sign("signed.pdf", signature: sig_field,
             reason: 'Some reason',
             certificate: HexaPDF.demo_cert.cert,
             key: HexaPDF.demo_cert.key,
             certificate_chain: [HexaPDF.demo_cert.sub_ca,
                                 HexaPDF.demo_cert.root_ca])
  end

  task external_sign: :environment do
    doc = if ARGV[0]
            HexaPDF::Document.open(ARGV[0])
          else
            HexaPDF::Document.new.tap do |hpdoc|
              hpdoc.pages.add(:A6, orientation: :landscape).canvas.
                font('Helvetica', size: 18).
                text('Digital Signature Test - Async External Signing', at: [10, 150])
            end
          end

    # Prepare the document for embedding of the digital signature
    data = nil # Used for storing the to-be-signed data
    signing_mechanism = lambda do |io, byte_range|
      # Store the to-be-signed data in the local variable data
      io.pos = byte_range[0]
      data = io.read(byte_range[1])
      io.pos = byte_range[2]
      data << io.read(byte_range[3])
      ""
    end
    doc.sign("signed_ext.pdf", signature_size: 10_000, external_signing: signing_mechanism)

    # Create the signature
    signature = OpenSSL::PKCS7.sign(HexaPDF.demo_cert.cert, HexaPDF.demo_cert.key, data,
                                    [HexaPDF.demo_cert.sub_ca, HexaPDF.demo_cert.root_ca],
                                    OpenSSL::PKCS7::DETACHED | OpenSSL::PKCS7::BINARY).to_der

    # Embed the signature
    HexaPDF::DigitalSignature::Signing.embed_signature(File.open('signed_ext.pdf', 'rb+'), signature)
  end

  task composer: :environment do
    lorem_ipsum = "Lorem ipsum dolor sit amet, con\u{00AD}sectetur"\
                  "adipis\u{00AD}cing elit, sed do eiusmod tempor incidi\u{00AD}dunt ut labore et"\
                  "dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exer\u{00AD}citation"\
                  "ullamco laboris nisi ut aliquip ex ea commodo consequat. ".tr("\n", " ")

    HexaPDF::Composer.create('composer.pdf') do |pdf|
      pdf.style(:base, line_spacing: 1.5, last_line_gap: true, text_align: :justify)
      pdf.style(:image, border: { width: 1 }, padding: 5, margin: 10)
      pdf.style(:link, fill_color: "hp-blue-dark", underline: true)
      image = File.join(__dir__, 'machupicchu.jpg')

      pdf.text(lorem_ipsum * 2)
      pdf.image(image, style: :image, width: 200, position: :float)
      pdf.image(image, style: :image, width: 200, position: [200, 300])
      pdf.text(lorem_ipsum * 20, position: :flow)

      pdf.formatted_text(["Produced by ",
                          { link: "https://hexapdf.gettalong.org", text: "HexaPDF",
                            style: :link },
                          " via HexaPDF::Composer"],
                         font_size: 15, text_align: :center, padding: 15)
    end
  end


  task my_form: :environment do


    HexaPDF::Composer.create('output.pdf') do |pdf|

      pdf.style(:base, line_spacing: 1.5, last_line_gap: true, text_align: :justify)
      pdf.style(:image, border: {width: 1}, padding: 5, margin: 10)
      pdf.style(:link, fill_color: "hp-blue-dark", underline: true)

      pdf.image(get_full_path_to_asset('strives_header.jpeg'), text_align: :center)
      pdf.text("Center Selection:  Nasa Langley Research Center", font: 'Helvetica', font_size: 12, line_spacing: 1.5, last_line_gap: true, text_align: :justify)
    end
  end

  task my_form2: :environment do

    sample_text = "Lorem ipsum dolor sit amet, con sectetur xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"\
                  "adipiscing elit, sed do eiusmod tempor incidi dunt ut labore et yyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyy"

    doc = HexaPDF::Document.new
    canvas = doc.pages.add.canvas

    canvas.image(get_full_path_to_asset('strives_header.jpeg'), at: [10, 782], width: 572, )

    base_font = doc.fonts.add(ARGV[0] || "Times")
    base_style = {font: base_font, font_size: 12, text_indent: 20}
    styles = {
      "Fonts | Font Sizes | Colors" => [
        {font: doc.fonts.add("Times", variant: :italic),
         font_size: 12, fill_color: "hp-blue-light"},
        {font: doc.fonts.add("Courier"), font_size: 12,
         fill_color: "hp-orange"},
        {font: doc.fonts.add("Helvetica", variant: :bold),
         font_size: 12, fill_alpha: 0.5},
      ],
      "Character Spacing | Word Spacing | Horizontal Scaling" => [
        {**base_style, character_spacing: 3},
        {**base_style, horizontal_scaling: 150},
        {**base_style, word_spacing: 15},
      ],
      "Text Rise" => [
        {**base_style, text_rise: 5},
        {**base_style, text_rise: -3},
      ],
      "Subscript | Superscript" => [
        {**base_style, font_size: 12, subscript: true},
        {**base_style, font_size: 12, superscript: true},
      ],
      "Underline | Strikeout" => [
        {**base_style, underline: true, strikeout: true},
        {**base_style, underline: true, strikeout: true, text_rise: 5},
        {**base_style, underline: true, strikeout: true, subscript: true},
      ],
      "Text Rendering Mode" => [
        {**base_style, text_rendering_mode: :stroke,
         stroke_width: 0.1},
        {**base_style, font_size: 12, text_rendering_mode: :fill_stroke,
         stroke_color: "hp-orange-light", stroke_width: 0.7,
         stroke_dash_pattern: [0.5, 1, 1.5], stroke_cap_style: :round},
      ],
      "Underlays | Overlays" => [
        {**base_style, underlays: [lambda do |canv, box|
          canv.fill_color("hp-orange-light2").opacity(fill_alpha: 0.5).
            rectangle(0, 0, box.width, box.height).fill
        end]},
        {**base_style, overlays: [lambda do |canv, box|
          canv.line_width(1).stroke_color("hp-teal-light2").
            line(0, -box.y_min, box.width, box.y_max - box.y_min).stroke
        end]},
      ],
      "Links" => [
        {**base_style, overlays: [
          [:link, dest: [canvas.context, :FitR, 100, 300, 200, 400]],
        ]},
        {**base_style, overlays: [
          [:link, uri: "https://hexapdf.gettalong.org",
           border: [0, 0, 2, [3, 3]], border_color: "hp-blue"],
        ]},
        {**base_style, overlays: [
          [:link, file: "text_layouter_styling.pdf", border: true],
        ]},
      ],
    }
    y = 750
    left = 10
    width = 600
    layouter = TextLayouter.new(base_style)
    styles.each do |desc, variations|
      items = sample_text.split(/(Lorem ipsum dolor|\b\w{2,5}\b)/).map do |str|
        if str.length >= 3 && str.length <= 5
          fragment(str, variations[str.length % variations.length])
        elsif str.length == 2
          fragment(str, variations.first)
        elsif str =~ /Lorem/
          fragment(str, variations.last)
        else
          fragment(str, base_style)
        end
      end
      items.unshift(fragment(desc + ": ", fill_color: "hp-blue-dark", **base_style))
      y = draw_text(layouter.fit(items, width, 400), canvas, left, y) - 20
    end

    doc.write("my_form2.pdf", optimize: true)










=begin

    canvas.font('Helvetica', size: 10)
    canvas.text("Center Selection:", at: [10, 750] )
    canvas.text("Nasa Langley Research Center" + lorem_ipsum, at: [100, 750] )
=end
    doc.write("my_form2.pdf", optimize: true)
  end

  def fragment(text, style)
    TextFragment.create(text, style)
  end

  def draw_text(result, canvas, x, y)
    raise "Error" unless result.remaining_items.empty?
    result.draw(canvas, x, y)
    y - result.height
  end








  task my_split: :environment do
    require 'combine_pdf'

    pages = CombinePDF.load("NF1915_chrome.pdf").pages;
    i = 0
    pages.each do |page|
      pdf = CombinePDF.new
      pdf << page
      pdf.save("#{i}.pdf")
      i+=1
    end
  end

  def get_full_path_to_asset(filename)
    manifest_file = Rails.application.assets_manifest.assets[filename]
    if manifest_file
      File.join(Rails.application.assets_manifest.directory, manifest_file)
    else
      Rails.application.assets&.[](filename)&.filename
    end
  end

  def create_pdf_split(pdf, split)
    new_pdf = HexaPDF::Document.new

    pdf.pages.each_with_index do |page, index|
      # Move on if we're outside the start/end range
      next if index + 1 < split[:start_page]
      next if index + 1 > split[:end_page]

      new_pdf.pages << new_pdf.import(page)
    end

    filename = Rails.root.join("tmp", "#{split[:filename]}.pdf").to_s

    # https://github.com/gettalong/hexapdf/issues/30
    # Adding `validate: false` as a workaround for the HexaPDF error:
    # Validation error: Required field BaseFont is not set
    pdf.write(filename, validate: false, optimize: true)
  end
end

#  https://tilo-sloboda.medium.com/hexapdf-the-cool-kid-on-the-block-1b8452993866
#  reaing 1099 form
#
#https://www.viget.com/articles/splitting-pdfs-with-hexapdf/
#
# https://world.hey.com/aesmail/custom-fonts-in-production-in-rails-7-0-d3765485