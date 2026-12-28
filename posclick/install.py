"""Guard against installing two apps that own the same POS DocTypes."""
import frappe


def before_install():
    if "posawesome" in frappe.get_installed_apps():
        frappe.throw(
            "POS Click cannot be installed alongside POS Awesome on the same site. "
            "Use a fresh site, or prepare and test a dedicated migration first."
        )
