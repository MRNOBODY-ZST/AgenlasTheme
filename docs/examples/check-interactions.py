"""Run with Python 3.10+, Playwright, and a Chromium browser. See INTERACTIONS.md."""
import os
import sys
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright


def app(page, route):
    page.goto(BASE + "?page=" + route, wait_until="domcontentloaded")


def button(page, name):
    return page.get_by_role("button", name=name, exact=True)


def dialog(page):
    return page.locator("dialog[open]")


def authenticator(page):
    for route, tab in (
        ("apps/user-management/users/view", "Security"),
        ("apps/ecommerce/customers/details", "Advanced Settings"),
    ):
        app(page, route)
        button(page, tab).click()
        button(page, "Add Authentication Step").click()
        button(page, "Use authenticator app").click()
        form = dialog(page)
        expect(form.get_by_role("heading")).to_have_text("Add Authenticator App")
        image = form.get_by_role("img", name="Scan this QR code")
        for _ in range(2):
            expect(image).to_be_visible()
            assert image.evaluate("""async img => {
                await img.decode();
                const r = img.getBoundingClientRect();
                const panel = img.closest('.app-modal-surface').getBoundingClientRect();
                return r.width > 0 && Math.abs(r.height - r.width * img.naturalHeight / img.naturalWidth) < 1
                    && r.left >= panel.left && r.right <= panel.right
                    && [img.closest('.app-modal-body'), img.closest('dialog'), document.documentElement]
                        .every(el => el.scrollWidth <= el.clientWidth);
            }"""), "QR image must fit at its intrinsic aspect ratio without horizontal scrolling"
            button(form, "Enter code manually").click()
            expect(image).to_have_count(0)
            expect(form).to_contain_text("enter this code")
            assert form.locator(".auth-code").inner_text().strip()
            button(form, "Scan barcode instead").press("Enter")
        expect(image).to_be_visible()
        button(form, "Enter code manually").click()
        button(form, "Close").click()
        expect(page.locator(".swal2-popup")).to_contain_text("Are you sure you would like to close?")
        button(page, "No, return").click()
        expect(button(form, "Scan barcode instead")).to_be_visible()
        button(form, "Close").click()
        button(page, "Yes, close it!").click()
        expect(form).to_have_count(0)
        button(page, "Add Authentication Step").click()
        button(page, "Use authenticator app").click()
        expect(button(form, "Scan barcode instead")).to_be_visible()
        page.keyboard.press("Escape")
        expect(form).to_have_count(0)


def header(page, width):
    app(page, "apps/support-center/overview")
    page.get_by_role("button", name="Notifications,").click()
    panel = page.locator(".notification-menu")
    expect(panel.get_by_role("tab", name="Updates")).to_have_attribute("aria-selected", "true")
    panel.get_by_role("tab", name="Alerts").click()
    expect(panel.locator(".notice-list > a")).to_have_count(7)
    panel.get_by_text("Project Alice", exact=True).click()
    expect(panel).to_be_visible()
    panel.get_by_role("tab", name="Logs").click()
    expect(panel.locator(".notice-list > a")).to_have_count(12)
    panel.get_by_role("tab", name="Updates").click()
    button(panel, "Upgrade").click()
    expect(dialog(page)).to_contain_text("Upgrade")
    page.keyboard.press("Escape")
    expect(dialog(page)).to_have_count(0)
    expect(page.get_by_role("button", name="Notifications,")).to_be_focused()

    if width < 992:
        button(page, "Search dashboard").click()
    else:
        page.get_by_role("combobox", name="Search dashboard").click()
    button(page, "Show search preferences").click()
    options = page.locator(".header-search-options")
    target = options.get_by_label("Users", exact=True)
    target.check()
    button(options, "Cancel").click()
    button(page, "Show search preferences").click()
    expect(target).not_to_be_checked()
    target.check()
    button(options, "Save Changes").click()
    button(page, "Show search preferences").click()
    expect(target).to_be_checked()
    button(options, "Cancel").click()
    button(page, "Show more search options").click()
    button(options, "Search").click()
    expect(page).to_have_url(BASE + "?page=utilities/search/horizontal")

    button(page, "Help").click()
    expect(dialog(page)).to_contain_text("Layout Builder")
    assert round(dialog(page).bounding_box()["width"]) == (350 if width < 768 else 525)
    dialog(page).get_by_role("link", name="Layout Builder").click()
    expect(page).to_have_url(BASE + "?page=layout-builder")
    expect(dialog(page)).to_have_count(0)


def billing_history(page):
    app(page, "account/activity")
    page.locator(".sc-page-content").get_by_role("link", name="Billing", exact=True).click()
    page.get_by_text("Cancel Subscription", exact=True).first.click()
    expect(page.locator(".swal2-popup")).to_be_visible()
    page.go_back()
    expect(page).to_have_url(BASE + "?page=account/activity")
    expect(page.locator(".sc-page-content")).to_be_visible()
    expect(page.locator(".swal2-container,.swal2-shown")).to_have_count(0)
    page.go_forward()
    expect(page).to_have_url(BASE + "?page=account/billing")
    expect(page.locator(".swal2-container,.swal2-shown")).to_have_count(0)


def ticket(page):
    app(page, "apps/support-center/overview")
    page.get_by_text("Create Ticket", exact=True).first.click()
    form = dialog(page)
    expect(form.get_by_role("heading", name="Create Ticket")).to_have_count(1)
    assign = form.get_by_role("combobox", name="Select a Team Member")
    assign.click()
    page.get_by_role("option", name="Karina Clark").click()
    expect(assign).to_have_text("Karina Clark")
    form.get_by_label("Attach files to ticket").set_input_files({
        "name": "feedback.txt", "mimeType": "text/plain", "buffer": b"demo"
    })
    button(form, "Remove feedback.txt").click()
    expect(button(form, "Remove feedback.txt")).to_have_count(0)
    button(form, "Submit").click()
    expect(page.locator(".swal2-popup")).to_contain_text("errors detected")
    button(page, "Ok, got it!").click()
    expect(assign).to_have_text("Karina Clark")
    button(form, "Cancel").click()
    button(page, "Yes, cancel it!").click()
    expect(dialog(page)).to_have_count(0)


def calendar(page):
    app(page, "apps/calendar")
    button(page, "Add Event").click()
    form = dialog(page)
    expect(form.get_by_role("heading")).to_have_text("Add a New Event")
    button(form, "Submit").click()
    expect(page.locator(".swal2-popup")).to_contain_text("errors detected")
    button(page, "Ok, got it!").click()
    button(form, "Cancel").click()
    button(page, "No, return").click()
    expect(page.locator(".swal2-popup")).to_contain_text("Your form has not been cancelled")
    button(page, "Ok, got it!").click()
    expect(form.locator("input[type=time]")).to_have_count(2)
    form.get_by_role("checkbox", name="All Day").check()
    expect(form.locator("input[type=time]")).to_have_count(0)
    form.get_by_role("textbox", name="Event Name").fill("Template interaction test")
    button(form, "Submit").click()
    expect(page.locator(".swal2-popup")).to_contain_text("New event added to calendar!")
    button(page, "Ok, got it!").click()
    expect(page.locator(".calendar-status")).to_have_text("Event added.")
    button(page, "List").click()
    page.get_by_text("Template interaction test", exact=True).click()
    expect(dialog(page)).to_contain_text("All Day")
    expect(dialog(page).get_by_text("--", exact=True)).to_have_count(2)
    button(dialog(page), "Edit Event").click()
    name = dialog(page).get_by_role("textbox", name="Event Name")
    expect(name).to_have_value("Template interaction test")
    name.fill("Updated interaction test")
    button(dialog(page), "Submit").click()
    button(page, "Ok, got it!").click()
    page.get_by_text("Updated interaction test", exact=True).click()
    button(dialog(page), "Delete event").click()
    expect(page.locator(".swal2-popup")).to_contain_text("Are you sure you would like to delete this event?")
    button(page, "No, return").click()
    expect(page.locator(".swal2-popup")).to_contain_text("Your event was not deleted")
    button(page, "Ok, got it!").click()
    expect(dialog(page)).to_contain_text("Updated interaction test")
    button(dialog(page), "Delete event").click()
    button(page, "Yes, delete it!").click()
    expect(page.locator(".calendar-status")).to_have_text("Event deleted.")
    expect(page.get_by_text("Updated interaction test", exact=True)).to_have_count(0)


def navigation(page, width):
    app(page, "index")
    if width < 992:
        button(page, "Open navigation").tap()
        button(page, "Payments").tap()
    else:
        button(page, "Payments").click()
    panel = page.locator(".widget-action-popover:popover-open")
    if width < 992:
        button(panel, "Subscription").tap()
    else:
        button(panel, "Subscription").click()
    recurring = panel.get_by_role("checkbox", name="Recurring")
    expect(recurring).to_be_checked()
    recurring.uncheck()
    panel.get_by_role("link", name="Billing", exact=True).click()
    expect(page).to_have_url(BASE + "?page=account/billing")
    expect(panel).to_have_count(0)
    if width < 992:
        button(page, "Open navigation").click()
    button(page, "Add project").click()
    expect(dialog(page)).to_contain_text("Project Type")
    page.keyboard.press("Escape")
    expect(dialog(page)).to_have_count(0)


def files(page):
    app(page, "apps/file-manager/folders")
    button(page, "New Folder").click()
    folder_name = page.get_by_role("textbox", name="Folder name")
    expect(folder_name).to_be_focused()
    folder_name.fill("Template test folder")
    button(page, "Create folder").click()
    page.get_by_role("link", name="Template test folder", exact=True).click()
    button(page, "Upload Files").click()
    expect(button(dialog(page), "Upload All")).to_have_count(0)
    dialog(page).locator("input[type=file]").set_input_files({
        "name": "notes.txt", "mimeType": "text/plain", "buffer": b"template test"
    })
    expect(dialog(page)).to_contain_text("notes.txt")
    button(dialog(page), "Upload All").click()
    expect(dialog(page)).to_have_count(0)
    button(page, "Actions for notes.txt").click()
    button(page, "Rename").click()
    page.get_by_role("textbox", name="New name").fill("updated.txt")
    button(page, "Save name").click()
    button(page, "Share link to updated.txt").click()
    url = page.get_by_role("textbox", name="Share link")
    expect(url).to_be_visible()
    assert "file=updated.txt" in url.input_value()
    page.keyboard.press("Escape")
    button(page, "Actions for updated.txt").click()
    with page.expect_download() as download:
        button(page, "Download File").click()
    assert download.value.suggested_filename == "updated.txt"
    assert download.value.path().read_bytes() == b"template test"
    button(page, "Actions for updated.txt").click()
    button(page, "Move to folder").click()
    dialog(page).get_by_label("account", exact=True).check()
    button(dialog(page), "Save").click()
    expect(button(page, "Actions for updated.txt")).to_have_count(0)
    app(page, "apps/file-manager/files")
    button(page, "Actions for updated.txt").click()
    button(page, "Delete").click()
    button(dialog(page), "No, cancel").click()
    button(page, "Actions for updated.txt").click()
    button(page, "Delete").click()
    button(dialog(page), "Yes, delete!").click()
    expect(dialog(page)).to_have_count(0)
    expect(button(page, "Actions for updated.txt")).to_have_count(0)


BASE = (sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:5173").rstrip("/") + "/"
if urlsplit(BASE).scheme not in ("http", "https"):
    raise ValueError("Pass an HTTP or HTTPS preview URL.")
with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path=os.getenv("BROWSER_BIN"), ignore_default_args=["--hide-scrollbars"])
    for width, height in ((1868, 893), (390, 844)):
        context = browser.new_context(viewport={"width": width, "height": height}, has_touch=width < 992, accept_downloads=True)
        page = context.new_page()
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        try:
            for case in (authenticator, ticket, header, navigation, billing_history, calendar, files):
                if case in (header, navigation):
                    case(page, width)
                else:
                    case(page)
                print(f"PASS {width}×{height} {case.__name__}", flush=True)
            assert not errors, errors
        finally:
            context.close()
    browser.close()
