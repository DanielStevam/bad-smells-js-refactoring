class ReportGenerator {
  constructor(database) {
    this.db = database;
  }

  // Constantes para evitar números mágicos
  static ADMIN_PRIORITY_THRESHOLD = 1000;
  static USER_MAX_VALUE = 500;

  generateReport(reportType, user, items) {
    this.validateInputs(reportType, user, items);

    const header = this.buildHeader(reportType, user);
    const { body, total } = this.buildBody(reportType, user, items);
    const footer = this.buildFooter(reportType, total);

    return `${header}${body}${footer}`.trim();
  }

  validateInputs(reportType, user, items) {
    if (!["CSV", "HTML"].includes(reportType)) {
      throw new Error(`Unsupported report type: ${reportType}`);
    }
    if (!user || !user.role || !user.name) {
      throw new Error("Invalid user");
    }
    if (!Array.isArray(items)) {
      throw new Error("Items must be an array");
    }
  }

  buildHeader(reportType, user) {
    const headers = {
      CSV: () => "ID,NOME,VALOR,USUARIO\n",
      HTML: () =>
        `<html><body>
<h1>Relatório</h1>
<h2>Usuário: ${user.name}</h2>
<table>
<tr><th>ID</th><th>Nome</th><th>Valor</th></tr>\n`,
    };
    return headers[reportType]();
  }

  buildBody(reportType, user, items) {
    let body = "";
    let total = 0;

    const visibleItems =
      user.role === "ADMIN"
        ? this.applyAdminLogic(items)
        : this.applyUserLogic(items);

    for (const item of visibleItems) {
      body += this.renderItemRow(item, user, reportType);
      total += item.value;
    }

    return { body, total };
  }

  applyAdminLogic(items) {
    return items.map((item) => {
      if (item.value > ReportGenerator.ADMIN_PRIORITY_THRESHOLD) {
        return { ...item, priority: true };
      }
      return { ...item, priority: false };
    });
  }

  applyUserLogic(items) {
    return items.filter((i) => i.value <= ReportGenerator.USER_MAX_VALUE);
  }

  renderItemRow(item, user, reportType) {
    const renderers = {
      CSV: () => `${item.id},${item.name},${item.value},${user.name}\n`,
      HTML: () => {
        const styleAttr = item.priority ? ' style="font-weight:bold;"' : "";
        return `<tr${styleAttr}><td>${item.id}</td><td>${item.name}</td><td>${item.value}</td></tr>`;
      },
    };
    return renderers[reportType]();
  }

  buildFooter(reportType, total) {
    const footers = {
      CSV: () => `\nTotal,,\n${total},,\n`,
      HTML: () => `</table>\n<h3>Total: ${total}</h3>\n</body></html>\n`,
    };
    return footers[reportType]();
  }
}
module.exports = { ReportGenerator };
