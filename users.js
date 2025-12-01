// Array para armazenar os usuários
let users = [];

// Regex para validação de email conforme especificado no documento
const emailRegex = /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;

// Regex para validação de URL
const urlRegex = /^https?:\/\/(www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_\+.~#?&//=]*)$/;

// Função para validar campo de texto (nome, sobrenome)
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

// Função para validar email
function validateEmail(email) {
    if (!email || email.trim() === '') {
        return 'Email é obrigatório';
    }
    if (!emailRegex.test(email)) {
        return 'Email inválido';
    }
    return '';
}

// Função para validar idade
function validateAge(age) {
    if (!age || age === '') {
        return 'Idade é obrigatória';
    }
    const ageNum = Number(age);
    if (isNaN(ageNum) || ageNum <= 0) {
        return 'Idade deve ser um número positivo';
    }
    if (ageNum >= 120) {
        return 'Idade deve ser menor que 120';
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

// Função para renderizar a lista de usuários
function renderUsers() {
    const usersList = document.getElementById('usersList');

    if (users.length === 0) {
        usersList.innerHTML = '<p class="empty-message">Nenhum usuário cadastrado ainda</p>';
        return;
    }

    usersList.innerHTML = users.map((user, index) => `
        <div class="item-card">
            <div class="item-image">
                <img src="${user.image || 'https://via.placeholder.com/150?text=Sem+Foto'}" 
                     alt="${user.firstName} ${user.lastName}"
                     onerror="this.src='https://via.placeholder.com/150?text=Sem+Foto'">
            </div>
            <div class="item-content">
                <h4>${user.firstName} ${user.lastName}</h4>
                <p><strong>Email:</strong> ${user.email}</p>
                <p><strong>Idade:</strong> ${user.age} anos</p>
            </div>
            <div class="item-actions">
                <button onclick="removeUser(${index})" class="btn btn-danger">Remover</button>
            </div>
        </div>
    `).join('');
}

// Função para adicionar usuário
function addUser(user) {
    users.push(user);
    renderUsers();
}

// Função para remover usuário
function removeUser(index) {
    if (confirm('Tem certeza que deseja remover este usuário?')) {
        users.splice(index, 1);
        renderUsers();
    }
}

// Função para carregar usuários da API
async function loadUsersFromAPI() {
    const loadBtn = document.getElementById('loadUsersBtn');
    loadBtn.textContent = 'Carregando...';
    loadBtn.disabled = true;

    try {
        const response = await fetch('https://dummyjson.com/users');
        const data = await response.json();

        // Mapear os campos conforme especificado
        const apiUsers = data.users.map(user => ({
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
            age: user.age,
            image: user.image
        }));

        users = apiUsers;
        renderUsers();
        alert(`${apiUsers.length} usuários carregados com sucesso!`);
    } catch (error) {
        alert('Erro ao carregar usuários da API');
        console.error('Erro:', error);
    } finally {
        loadBtn.textContent = 'Carregar da API';
        loadBtn.disabled = false;
    }
}

// Event listener para o formulário
document.getElementById('userForm').addEventListener('submit', function(e) {
    e.preventDefault();
    clearErrors();

    // Obter valores dos campos
    const firstName = document.getElementById('firstName').value.trim();
    const lastName = document.getElementById('lastName').value.trim();
    const email = document.getElementById('email').value.trim();
    const age = document.getElementById('age').value;
    const image = document.getElementById('image').value.trim();

    // Validar campos
    let hasError = false;

    const firstNameError = validateTextField(firstName, 'Nome');
    if (firstNameError) {
        showError('firstName', firstNameError);
        hasError = true;
    }

    const lastNameError = validateTextField(lastName, 'Sobrenome');
    if (lastNameError) {
        showError('lastName', lastNameError);
        hasError = true;
    }

    const emailError = validateEmail(email);
    if (emailError) {
        showError('email', emailError);
        hasError = true;
    }

    const ageError = validateAge(age);
    if (ageError) {
        showError('age', ageError);
        hasError = true;
    }

    const imageError = validateImageUrl(image);
    if (imageError) {
        showError('image', imageError);
        hasError = true;
    }

    // Se houver erro, não submeter
    if (hasError) {
        return;
    }

    // Criar objeto usuário
    const newUser = {
        firstName,
        lastName,
        email,
        age: Number(age),
        image: image || null
    };

    // Adicionar usuário
    addUser(newUser);

    // Limpar formulário
    this.reset();

    // Mostrar mensagem de sucesso
    alert('Usuário adicionado com sucesso!');
});

// Event listener para carregar usuários da API
document.getElementById('loadUsersBtn').addEventListener('click', loadUsersFromAPI);

// Renderizar lista inicial
renderUsers();