// Array para armazenar os produtos
let products = [];

// Regex para validação de URL
const urlRegex = /^https?:\/\/(www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_\+.~#?&//=]*)$/;

// Função para validar campo de texto (título, descrição, marca, categoria)
function validateTextField(value, fieldName) {
    if (!value || value.trim() === '') {
        return `${fieldName} é obrigatório`;
    }
    if (value.length < 3) {
        return `${fieldName} deve ter no mínimo 3 caracteres`;
    }
    if (value.length > 50) {
        return `${fieldName} deve ter no máximo 50 caracteres`;
    }
    return '';
}

// Função para validar preço
function validatePrice(price) {
    if (!price || price === '') {
        return 'Preço é obrigatório';
    }
    const priceNum = Number(price);
    if (isNaN(priceNum) || priceNum <= 0) {
        return 'Preço deve ser um número positivo';
    }
    if (priceNum >= 120) {
        return 'Preço deve ser menor que 120';
    }
    return '';
}

// Função para validar URL (opcional)
function validateImageUrl(url) {
    if (!url || url.trim() === '') {
        return ''; // Campo opcional
    }
    if (!urlRegex.test(url)) {
        return 'URL inválida';
    }
    return '';
}

// Função para exibir erro
function showError(fieldId, message) {
    const errorElement = document.getElementById(`${fieldId}Error`);
    const inputElement = document.getElementById(fieldId);

    if (message) {
        errorElement.textContent = message;
        inputElement.classList.add('error');
    } else {
        errorElement.textContent = '';
        inputElement.classList.remove('error');
    }
}

// Função para limpar todos os erros
function clearErrors() {
    const errorElements = document.querySelectorAll('.error-message');
    errorElements.forEach(el => el.textContent = '');

    const inputElements = document.querySelectorAll('.error');
    inputElements.forEach(el => el.classList.remove('error'));
}

// Função para renderizar a lista de produtos
function renderProducts() {
    const productsList = document.getElementById('productsList');

    if (products.length === 0) {
        productsList.innerHTML = '<p class="empty-message">Nenhum produto cadastrado ainda</p>';
        return;
    }

    productsList.innerHTML = products.map((product, index) => `
        <div class="item-card">
            <div class="item-image">
                <img src="${product.thumbnail || 'https://via.placeholder.com/200?text=Sem+Imagem'}" 
                     alt="${product.title}"
                     onerror="this.src='https://via.placeholder.com/200?text=Sem+Imagem'">
            </div>
            <div class="item-content">
                <h4>${product.title}</h4>
                <p class="product-description">${product.description}</p>
                <p><strong>Preço:</strong> R$ ${product.price.toFixed(2)}</p>
                <p><strong>Marca:</strong> ${product.brand}</p>
                <p><strong>Categoria:</strong> ${product.category}</p>
            </div>
            <div class="item-actions">
                <button onclick="removeProduct(${index})" class="btn btn-danger">Remover</button>
            </div>
        </div>
    `).join('');
}

// Função para adicionar produto
function addProduct(product) {
    products.push(product);
    renderProducts();
}

// Função para remover produto
function removeProduct(index) {
    if (confirm('Tem certeza que deseja remover este produto?')) {
        products.splice(index, 1);
        renderProducts();
    }
}

// Função para carregar produtos da API
async function loadProductsFromAPI() {
    const loadBtn = document.getElementById('loadProductsBtn');
    loadBtn.textContent = 'Carregando...';
    loadBtn.disabled = true;

    try {
        const response = await fetch('https://dummyjson.com/products');
        const data = await response.json();

        // Mapear os campos conforme especificado
        const apiProducts = data.products.map(product => ({
            title: product.title,
            description: product.description,
            price: product.price,
            brand: product.brand,
            category: product.category,
            thumbnail: product.thumbnail
        }));

        products = apiProducts;
        renderProducts();
        alert(`${apiProducts.length} produtos carregados com sucesso!`);
    } catch (error) {
        alert('Erro ao carregar produtos da API');
        console.error('Erro:', error);
    } finally {
        loadBtn.textContent = 'Carregar da API';
        loadBtn.disabled = false;
    }
}

// Event listener para o formulário
document.getElementById('productForm').addEventListener('submit', function(e) {
    e.preventDefault();
    clearErrors();

    // Obter valores dos campos
    const title = document.getElementById('title').value.trim();
    const description = document.getElementById('description').value.trim();
    const price = document.getElementById('price').value;
    const brand = document.getElementById('brand').value.trim();
    const category = document.getElementById('category').value.trim();
    const thumbnail = document.getElementById('thumbnail').value.trim();

    // Validar campos
    let hasError = false;

    const titleError = validateTextField(title, 'Título');
    if (titleError) {
        showError('title', titleError);
        hasError = true;
    }

    const descriptionError = validateTextField(description, 'Descrição');
    if (descriptionError) {
        showError('description', descriptionError);
        hasError = true;
    }

    const priceError = validatePrice(price);
    if (priceError) {
        showError('price', priceError);
        hasError = true;
    }

    const brandError = validateTextField(brand, 'Marca');
    if (brandError) {
        showError('brand', brandError);
        hasError = true;
    }

    const categoryError = validateTextField(category, 'Categoria');
    if (categoryError) {
        showError('category', categoryError);
        hasError = true;
    }

    const thumbnailError = validateImageUrl(thumbnail);
    if (thumbnailError) {
        showError('thumbnail', thumbnailError);
        hasError = true;
    }

    // Se houver erro, não submeter
    if (hasError) {
        return;
    }

    // Criar objeto produto
    const newProduct = {
        title,
        description,
        price: Number(price),
        brand,
        category,
        thumbnail: thumbnail || null
    };

    // Adicionar produto
    addProduct(newProduct);

    // Limpar formulário
    this.reset();

    // Mostrar mensagem de sucesso
    alert('Produto adicionado com sucesso!');
});

// Event listener para carregar produtos da API
document.getElementById('loadProductsBtn').addEventListener('click', loadProductsFromAPI);

// Renderizar lista inicial
renderProducts();