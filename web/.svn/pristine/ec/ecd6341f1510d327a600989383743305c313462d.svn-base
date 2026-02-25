namespace :strives_form do
  require 'hexapdf'
  #require HexaPDF.data_dir + '/cert/demo_cert.rb'
  include HexaPDF::Layout
  require 'stringio'

  desc "Creates NF1915 form"

  task create: :environment do
    my_pdf = HexaPDF::Document.new
    page = my_pdf.pages.add
    canvas = page.canvas
    canvas.image(get_full_path_to_asset('strives_header_3.jpeg'), at: [10, 765], width: 572)
    canvas.font("Helvetica", size: 12)

    form = my_pdf.acro_form(create: true)

    y = 740
    canvas.text("Center Selection", at: [10, y])
    tx = form.create_text_field("Center Selection", font_size: 12)
    widget = tx.create_widget(page, Rect: [10, y-5, 582, y-30])
    widget.border_style(color: 0, width: 1)
    tx.field_value = "NASA Langley Research Center"

    y = y - 60
    canvas.text("First Author/Initiator", at: [10, y])
    tx = form.create_text_field("First Author", font_size: 12)
    widget = tx.create_widget(page, Rect: [10, y-5, 200, y-30])
    widget.border_style(color: 0, width: 1)
    tx.field_value = "Jan L. Spangler"

    canvas.text("Affiliation", at: [200, y])
    tx = form.create_text_field("Affiliation", font_size: 12)
    widget = tx.create_widget(page, Rect: [200, y-5,400, y-30])
    widget.border_style(color: 0, width: 1)
    tx.field_value = "Science and Technology Corp."

    canvas.text("Org Code", at: [400, y])
    tx = form.create_text_field("Org Code", font_size: 12)
    widget = tx.create_widget(page, Rect: [400, y-5,475, y-30])
    widget.border_style(color: 0, width: 1)
    tx.field_value = "310"

    canvas.text("Telephone Number", at: [475, y])
    tx = form.create_text_field("Telephhone Number", font_size: 12)
    widget = tx.create_widget(page, Rect: [475, y-5, 582, y-30])
    widget.border_style(color: 0, width: 1)
    tx.field_value = "757-947-4025"

    y = y - 60
    canvas.text("Authors and Affiliations", at: [10, y])
    tx = form.create_multiline_text_field("Authors", font_size: 10, align: :left)
    widget = tx.create_widget(page, Rect: [10, y-5, 582, y-120])
    widget.border_style(color: 0, width: 1)
    tx.field_value = "Sample author!\n" * 10

    y = y - 150
    canvas.text("Report Title", at: [10, y])
    tx = form.create_text_field("Report Title", font_size: 12)
    widget = tx.create_widget(page, Rect: [10, y-5, 582, y-30])
    widget.border_style(color: 0, width: 1)
    tx.field_value = "Lifetime Evaluation of Left Ventricular Structure and Function in Male C57BL/6J Mice after Gamma and Space-Type Radiation Exposure"

    y = y - 60
    canvas.text("Report Type", at: [10, y])
    rb = form.create_radio_button("Radio")

    x =  10
    widget = rb.create_widget(page, value: :TM, Rect: [x, y-15, x + 15, y-30])
    canvas.text("TM (Technical Memorandum)", at: [x + 20, y-27])

    widget = rb.create_widget(page, value: :TP, Rect: [x, y-35, x + 15, y-50])
    canvas.text("TP (Technical Publication)", at: [x + 20, y-47])

    widget = rb.create_widget(page, value: :CR, Rect: [x, y-55, x+15, y-70])
    canvas.text("CR (Contractor Report)", at: [x + 20, y-67])

    widget = rb.create_widget(page, value: :CP, Rect: [x, y-75, x+15, y-90])
    canvas.text("CP (Conference Proceeding)", at: [x + 20, y-87])

    widget = rb.create_widget(page, value: :SP, Rect: [x, y-95, x+15, y-110])
    canvas.text("SP (Special Publication)", at: [x + 20, y-107])

    x =  200
    widget = rb.create_widget(page, value: :Abstract, Rect: [x, y-15, x + 15, y-30])
    canvas.text("Abstract", at: [x + 20, y-27])

    widget = rb.create_widget(page, value: :Article, Rect: [x, y-35, x + 15, y-50])
    canvas.text("Journal Article", at: [x + 20, y-47])

    widget = rb.create_widget(page, value: :ConfPaper, Rect: [x, y-55, x+15, y-70])
    canvas.text("Conference Paper", at: [x + 20, y-67])

    widget = rb.create_widget(page, value: :ConfPoster, Rect: [x, y-75, x+15, y-90])
    canvas.text("Conference Poster", at: [x + 20, y-87])

    widget = rb.create_widget(page, value: :ConfPresentation, Rect: [x, y-95, x+15, y-110])
    canvas.text("Conference Presentation", at: [x + 20, y-107])
    rb.field_value = :CP

    x =  350
    widget = rb.create_widget(page, value: :Presentation, Rect: [x, y-15, x + 15, y-30])
    canvas.text("Oral/Visual Presentation", at: [x + 20, y-27])

    widget = rb.create_widget(page, value: :Book, Rect: [x, y-35, x + 15, y-50])
    canvas.text("Book/Book Chapter", at: [x + 20, y-47])

    widget = rb.create_widget(page, value: :Website, Rect: [x, y-55, x+15, y-70])
    canvas.text("Website/NASA Only or Public", at: [x + 20, y-67])

    widget = rb.create_widget(page, value: :Other, Rect: [x, y-75, x+15, y-90])
    canvas.text("Other", at: [x + 20, y-87])


    tx = form.create_text_field("Other Text", font_size: 12)
    widget = tx.create_widget(page, Rect: [x+ 60, y-75, x+200, y-90])
    widget.border_style(color: 0, width: 1)


    rb.field_value = :CP

    y = y - 140
    canvas.text("Reviews assess the technical integrity and merit of the activity", at: [10, y])
    canvas.text("or research being performed and the results being documented.", at: [10, y-15])

    tx = form.create_text_field("sig1", font_size: 12)
    widget = tx.create_widget(page, Rect: [10, y-20, 200, y-45])
    widget.border_style(color: 0, width: 1)
    tx.field_value = "1.Name: \t" +  "Jan Spangler"
    tx = form.create_text_field("sig2", font_size: 12)
    widget = tx.create_widget(page, Rect: [10, y-45, 200, y-70])
    widget.border_style(color: 0, width: 1)
    tx.field_value = "2.Name: \t" + "Tom Jones"
    tx = form.create_text_field("sig3", font_size: 12)
    widget = tx.create_widget(page, Rect: [10, y-70, 200, y-95])
    widget.border_style(color: 0, width: 1)
    tx.field_value = "3.Name: \t" + "Joe Blow"

    y = y - 125
    canvas.text("Branch Chief Review", at: [10, y])
    tx = form.create_text_field("sig_final", font_size: 12)
    widget = tx.create_widget(page, Rect: [10, y-5, 200, y-30])
    widget.border_style(color: 0, width: 1)
    tx.field_value = "Name: \t" + "Adam Driver"

    y = y - 60
    canvas.text("Comments", at: [10, y])
    tx = form.create_multiline_text_field("Comments", font_size: 10, align: :left)
    widget = tx.create_widget(page, Rect: [10, y-5, 582, y-80])
    widget.border_style(color: 0, width: 1)
    tx.field_value = "Sample comment!\n" * 15 + "end"

    filepath = Rails.root.join('tmp', 'pdfs', "#{id}.pdf")
    my_pdf.write(filepath, optimize: true)
    filepath
  end
end