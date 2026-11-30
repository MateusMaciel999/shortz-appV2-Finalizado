const User = require('./userModel');
const bcrypt = require('bcryptjs');
const validateRegistration = require('./registrationValidation');

exports.register = async (req, res) => {
    const { username, email, password, confirmPassword, fullName } = req.body;
    try {
        const validationError = validateRegistration({ username, email, password, confirmPassword });
        if (validationError) {
            req.flash('error', validationError);
            return res.redirect('/register');
        }

        // Verificar se usuário ou e-mail já existem.
        const emailExists = await User.findOne({ where: { email } });
        const usernameExists = await User.findOne({ where: { username } });
        if (emailExists || usernameExists) {
            req.flash('error', 'Este e-mail ou usuário já está cadastrado.');
            return res.redirect('/register');
        }

        // Gerar hash da senha antes de salvar no banco.
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        await User.create({
            username,
            email,
            password: hashedPassword,
            fullName
        });

        req.flash('success', 'Conta criada com sucesso! Faça seu login.');
        res.redirect('/login');

    } catch (error) {
        console.error(error);
        req.flash('error', 'Erro ao criar conta. Verifique os dados e tente novamente.');
        res.redirect('/register');
    }
};

exports.login = async (req, res) => {
   try {
      const { login, password } = req.body;

      const user = await User.findOne({
         where: {
            [require('sequelize').Op.or]: [{ email: login }, { username: login }]
         }
      });

      if (!user || !(await bcrypt.compare(password, user.password))) {
         req.flash('error', 'E-mail/Usuário ou senha incorretos.');
         return res.redirect('/login');
      }

      req.session.user = {
         id: user.id,
         username: user.username,
         email: user.email
      };

      res.redirect('/feed');

   } catch (error) {
      console.error(error);
      req.flash('error', 'Ocorreu um erro ao tentar entrar.');
      res.redirect('/login');
   }
};

exports.logout = (req, res) => {
   req.session.destroy(() => {
      res.redirect('/');
   });
};

exports.getProfile = async (userId) => {
    try {
        const user = await User.findByPk(userId, {
            attributes: ['id', 'username', 'email', 'fullName', 'bio', 'profilePic']
        });
        return user;
    } catch (error) {
        console.error(error);
        throw new Error('Erro ao buscar perfil do usuário.');
    }
};

exports.updateProfile = async (req, res) => {
    try {
        const { fullName, bio } = req.body;
        const userId = req.session.user.id;

        const updateData = { fullName, bio };

        if (req.file) {
            updateData.profilePic = req.file.filename;
        }

        await User.update(updateData, { where: { id: userId } });

        req.flash('success', 'Perfil atualizado com sucesso!');
        res.redirect('/profile/edit');

    } catch (error) {
        console.error(error);
        req.flash('error', 'Erro ao atualizar perfil.');
        res.redirect('/profile/edit');
    }
};
