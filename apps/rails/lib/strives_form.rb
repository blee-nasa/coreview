# frozen_string_literal: true

require 'hexapdf'
include HexaPDF::Layout

# Class for generating NF195 form
class StrivesForm
  def my_get_full_path_to_asset(filename)
    # manifest_file = Rails.application.assets_manifest.assets[filename]
    # if manifest_file
    #   File.join(Rails.application.assets_manifest.directory, manifest_file)
    # else
    #   Rails.application.assets&.[](filename)&.filename
    # end
    "#{Rails.root}/lib/assets/images/#{filename}"
  end

  def create(doc)
    my_pdf = HexaPDF::Document.new
    page = my_pdf.pages.add
    canvas = page.canvas
    canvas.image(my_get_full_path_to_asset('strives_header_3.jpg'), at: [10, 765], width: 572)
    canvas.font('Helvetica', size: 10)

    form = my_pdf.acro_form(create: true)

    y = 740
    canvas.text('Center Selection', at: [10, y])
    tx = form.create_text_field('Center Selection', font_size: 10)
    widget = tx.create_widget(page, Rect: [10, y - 5, 400, y - 30])
    widget.border_style(color: 0, width: 1)
    tx.field_value = 'NASA Langley Research Center'

    canvas.text('Date', at: [400, y])
    tx = form.create_text_field('Date', font_size: 10)
    widget = tx.create_widget(page, Rect: [400, y - 5, 582, y - 30])
    widget.border_style(color: 0, width: 1)
    tx.field_value = Time.now.strftime('%b %d, %Y %l:%M %p')

    y -= 60
    canvas.text('First Author/Initiator', at: [10, y])
    tx = form.create_text_field('First Author', font_size: 10)
    widget = tx.create_widget(page, Rect: [10, y - 5, 200, y - 30])
    widget.border_style(color: 0, width: 1)
    tx.field_value = doc.user&.name

    canvas.text('Affiliation', at: [200, y])
    tx = form.create_text_field('Affiliation', font_size: 10)
    widget = tx.create_widget(page, Rect: [200, y - 5, 400, y - 30])
    widget.border_style(color: 0, width: 1)
    tx.field_value = doc.user&.affiliation

    canvas.text('Org Code', at: [400, y])
    tx = form.create_text_field('Org Code', font_size: 10)
    widget = tx.create_widget(page, Rect: [400, y - 5, 475, y - 30])
    widget.border_style(color: 0, width: 1)
    tx.field_value = doc.user&.org

    canvas.text('Telephone Number', at: [475, y])
    tx = form.create_text_field('Telephhone Number', font_size: 10)
    widget = tx.create_widget(page, Rect: [475, y - 5, 582, y - 30])
    widget.border_style(color: 0, width: 1)
    tx.field_value = doc.user&.phone

    y -= 60
    canvas.text('Authors and Affiliations', at: [10, y])
    tx = form.create_multiline_text_field('Authors', font_size: 10, align: :left)
    widget = tx.create_widget(page, Rect: [10, y - 5, 582, y - 90])
    widget.border_style(color: 0, width: 1)
    tx.field_value = authors(doc)

    y -= 120
    canvas.text('Report Title', at: [10, y])
    tx = form.create_text_field('Report Title', font_size: 10)
    widget = tx.create_widget(page, Rect: [10, y - 5, 582, y - 30])
    widget.border_style(color: 0, width: 1)
    tx.field_value = doc.title

    y -= 60
    canvas.text('Report Type', at: [10, y])
    rb = form.create_radio_button('Radio')

    x = 10
    rb.create_widget(page, value: :TM, Rect: [x, y - 15, x + 15, y - 30])
    canvas.text('TM (Technical Memorandum)', at: [x + 20, y - 27])

    rb.create_widget(page, value: :TP, Rect: [x, y - 35, x + 15, y - 50])
    canvas.text('TP (Technical Publication)', at: [x + 20, y - 47])

    rb.create_widget(page, value: :CR, Rect: [x, y - 55, x + 15, y - 70])
    canvas.text('CR (Contractor Report)', at: [x + 20, y - 67])

    rb.create_widget(page, value: :CP, Rect: [x, y - 75, x + 15, y - 90])
    canvas.text('CP (Conference Proceeding)', at: [x + 20, y - 87])

    rb.create_widget(page, value: :SP, Rect: [x, y - 95, x + 15, y - 110])
    canvas.text('SP (Special Publication)', at: [x + 20, y - 107])

    x = 200
    rb.create_widget(page, value: :Abstract, Rect: [x, y - 15, x + 15, y - 30])
    canvas.text('Abstract', at: [x + 20, y - 27])

    rb.create_widget(page, value: :Journal_article, Rect: [x, y - 35, x + 15, y - 50])
    canvas.text('Journal Article', at: [x + 20, y - 47])

    rb.create_widget(page, value: :Conf_paper, Rect: [x, y - 55, x + 15, y - 70])
    canvas.text('Conference Paper', at: [x + 20, y - 67])

    rb.create_widget(page, value: :Conf_poster, Rect: [x, y - 75, x + 15, y - 90])
    canvas.text('Conference Poster', at: [x + 20, y - 87])

    rb.create_widget(page, value: :Conf_presentation, Rect: [x, y - 95, x + 15, y - 110])
    canvas.text('Conference Presentation', at: [x + 20, y - 107])
    rb.field_value = :CP

    x = 350
    rb.create_widget(page, value: :Video, Rect: [x, y - 15, x + 15, y - 30])
    canvas.text('Oral/Visual Presentation', at: [x + 20, y - 27])

    rb.create_widget(page, value: :Book, Rect: [x, y - 35, x + 15, y - 50])
    canvas.text('Book/Book Chapter', at: [x + 20, y - 47])

    rb.create_widget(page, value: :Website, Rect: [x, y - 55, x + 15, y - 70])
    canvas.text('Website/NASA Only or Public', at: [x + 20, y - 67])

    rb.create_widget(page, value: :Other, Rect: [x, y - 75, x + 15, y - 90])
    canvas.text('Other', at: [x + 20, y - 87])

    tx = form.create_text_field('Other Text', font_size: 10)
    widget = tx.create_widget(page, Rect: [x + 60, y - 75, x + 200, y - 90])
    widget.border_style(color: 0, width: 1)

    rb.field_value = doc.category
    tx.field_value = doc.other_doc_type if rb.field_value == :Other && doc.other_doc_type

    reviewers = technical_reviewers(doc)
    y1 = y - 140
    unless reviewers.empty?
      y -= 140
      canvas.text('Reviews assess the technical integrity and merit of the activity' \
                  'or research being performed and the results being documented.', at: [10, y - 15])
      y1 = y - 20
      y2 = y - 45
      reviewers.each.with_index(1) do |reviewer, index|
        create_reviewer_fields(page, form, index, y1, y2, reviewer)
        y1 -= 25
        y2 -= 25
      end
    end

    y = reviewers.empty? ? y - 140 : y1 - 25
    canvas.text('Branch Chief Review', at: [10, y])
    create_reviewer_fields(page, form, 99, y - 5, y - 30, final_reviewer(doc))

    y -= 60
    canvas.text('Note: All NASA STI must be approved via the STRIVES/NASA Form (NF) 1676 prior to being published, '\
                'disseminated,', at: [10, y])
    y -= 10
    canvas.text('or presented external to NASA (or presented at internal meetings '\
                'or conferences at which foreign persons may be present).', at: [10, y])
    y -= 10
    canvas.text('STRIVES/NF1676 available at: https://strives/nasa.gov (Requires login)', at: [10, y])

    y -= 30
    canvas.text('Comments', at: [10, y])
    tx = form.create_multiline_text_field('Comments', font_size: 10, align: :left)
    widget = tx.create_widget(page, Rect: [10, y - 5, 582, y - 60])
    widget.border_style(color: 0, width: 1)

    page2 = my_pdf.pages.add
    canvas = page2.canvas
    canvas.image(my_get_full_path_to_asset('strives_header_3.jpg'), at: [10, 765], width: 572)
    canvas.font('Helvetica', size: 10)

    y = 740
    canvas.text('First Author/Initiator', at: [10, y])
    canvas.text('The name, affiliation, organization code, and phone number for '\
                'the first author or the person initiating the form.', at: [10, y - 10])

    y -= 30
    canvas.text('Authors and Affiliations', at: [10, y])
    canvas.text('Persons who performed the work described in the scientific and technical '\
                'effectively defend the main technical', at: [10, y - 10])
    canvas.text('content to a peer group. (Unless someone else is designated as a contact person, questions '\
                'about the report', at: [10, y - 20])
    canvas.text('will be directed to the first author, who will be contacted to check the report.)', at: [10, y - 30])

    y -= 50
    canvas.text('Report Title', at: [10, y])
    canvas.text('Must match title on the STI document and on the Scientific, Technical and Research '\
                'Information discoVEry ',
                at: [10, y - 10])
    canvas.text('System (STRIVES)/NASA Form (NF) 1676.', at: [10, y - 20])

    y -= 40
    canvas.text('Report Type', at: [10, y])
    canvas.text('Select the appropriate report type. Only one report type may be selected.', at: [10, y - 10])

    y -= 30
    canvas.text('Technical Reviews', at: [10, y])
    canvas.text('Technical reviews assess the technical integrity and merit of the activity '\
                'or research being performed and the results', at: [10, y - 10])
    canvas.text('being documented. Technical reviews are to be completed outside '\
                'of the STRIVES/NF1676 process.', at: [10, y - 20])

    y -= 40
    canvas.text('Branch Chief Review', at: [10, y])
    canvas.text('Branch Chief review assures technical reviewers are appropriate, the number of '\
                'reviewers is consistent with the report', at: [10, y - 10])
    canvas.text('type, the report type is correct, and required resources are available (e.g., travel support).',
                at: [10, y - 20])

    y -= 40
    canvas.text('Note', at: [10, y])
    canvas.text('STRIVES/NF1676 is available at: https://strives.nasa.gov', at: [10, y - 10])

    y -= 30
    canvas.text('Comments', at: [10, y])
    canvas.text('Enter comments to record additional information.', at: [10, y - 10])

    pdf_directory = Rails.root.join('tmp', 'pdfs')
    FileUtils.mkdir_p(pdf_directory)
    filename = pdf_directory.join("#{doc.id}.pdf").to_s
    my_pdf.write(filename, optimize: true)
    filename
  end

  private

  def create_reviewer_fields(page, form, index, y1, y2, reviewer)
    font_size = 10
    tx = form.create_text_field("sig_name#{index}", font_size: font_size)
    widget = tx.create_widget(page, Rect: [10, y1, 200, y2])
    widget.border_style(color: 0, width: 1)
    tx.field_value = if index < 99
                       "#{index}.Name: \t#{reviewer[0]}"
                     else
                       "Name: \t#{reviewer[0]}"
                     end
    tx = form.create_text_field("sig_email#{index}", font_size: font_size)
    widget = tx.create_widget(page, Rect: [200, y1, 400, y2])
    widget.border_style(color: 0, width: 1)
    tx.field_value = "Email: \t#{reviewer[1]}"
    tx = form.create_text_field("sig_org#{index}", font_size: font_size)
    widget = tx.create_widget(page, Rect: [400, y1, 582, y2])
    widget.border_style(color: 0, width: 1)
    tx.field_value = "Org: \t#{reviewer[2]}"
  end

  def authors(doc)
    # prefix string variable with the  unary + operator to make it mutable
    str = +''
    doc.authors.each do |author|
      str << "#{author.name}   (#{author.affiliation};  #{author.email})\n"
    end
    str
  end

  def technical_reviewers(doc)
    arry = []

    (doc.roles.pluck(:name) - %w[corr_author branch_final branch_first]).each do |role_name|
      arry.concat name_email_org(role_name, doc)
    end
    arry.uniq
  end

  def name_email_org(role_name, doc)
    arry1 = User.with_role(role_name, doc).pluck(:name)
    arry2 = User.with_role(role_name, doc).pluck(:email)
    arry3 = User.with_role(role_name, doc).pluck(:org)
    [arry1, arry2, arry3].transpose
  end

  def final_reviewer(doc)
    name_email_org(:branch_final, doc).first
  end
end
