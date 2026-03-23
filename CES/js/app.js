document.addEventListener('DOMContentLoaded', () => {
    const model = new BankModel();
    const view = new BankView();
    const controller = new BankController(model, view);

    controller.init();
});