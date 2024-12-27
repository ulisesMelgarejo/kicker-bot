const { Client, GatewayIntentBits, SlashCommandBuilder } = require('discord.js');
require('dotenv').config();

const token = process.env.TOKEN

const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMembers] });

client.once('ready', () => {
    console.log(`Logged in as ${client.user.tag}`);

    const ping = new SlashCommandBuilder()
        .setName('ping')
        .setDescription('Replies with Pong!');

    const historia = new SlashCommandBuilder()
        .setName('historia')
        .setDescription('Responde con una historia de al menos 10 líneas');

    const kick = new SlashCommandBuilder()
        .setName('patear')
        .setDescription('Expulsa a un usuario')
        .addUserOption(option => option.setName('target').setDescription('El usuario a expulsar').setRequired(true));

    client.application.commands.create(ping);
    client.application.commands.create(historia);
    client.application.commands.create(kick);
});

client.on('interactionCreate', async interaction => {
    if (!interaction.isCommand()) return;

    const { commandName } = interaction;

    if (commandName === 'ping') {
        await interaction.reply({ content: 'Pong!', ephemeral: true });
    } else if (commandName === 'historia') {
        await interaction.reply({ content: 'Había una vez, en un reino muy lejano, un valiente caballero llamado Sir Lancelot. Sir Lancelot era conocido por su valentía y su nobleza. Un día, el rey le encomendó una misión muy importante: rescatar a la princesa del dragón que la tenía cautiva. Sin dudarlo, Sir Lancelot se armó con su espada y su escudo, y partió hacia la cueva del dragón. Después de una larga y peligrosa travesía, llegó a la cueva y se enfrentó al dragón en una feroz batalla. Con su habilidad y coraje, logró derrotar al dragón y liberar a la princesa. El reino celebró su victoria con una gran fiesta, y Sir Lancelot fue honrado como el héroe del reino. Desde entonces, su leyenda se cuenta en todas partes, inspirando a generaciones de valientes caballeros.', ephemeral: true });
    } else if (commandName === 'patear') {
        const user = interaction.options.getUser('target');
        const member = interaction.guild.members.resolve(user);

        // Verificar si el usuario tiene el rol "SOM | Administrador" o es el propietario del servidor
        const hasRole = interaction.member.roles.cache.some(role => role.name === 'SOM | Administrador');
        const isOwner = interaction.guild.ownerId === interaction.user.id;

        if (!hasRole && !isOwner) {
            return interaction.reply({ content: 'No tienes permisos para usar este comando.', ephemeral: true });
        }

        if (member) {
            // Responder inmediatamente a la interacción
            await interaction.reply({ content: `Expulsando a ${user.tag}...`, ephemeral: true });

            // Crear una invitación al servidor
            const invite = await interaction.guild.invites.create(interaction.channel.id, {
                maxAge: 86400, // 1 día
                maxUses: 1
            });

            // Enviar un mensaje privado al usuario con la invitación
            try {
                await user.send(`Has sido expulsado del servidor por inactividad de más de 60 días, pero puedes volver usando esta invitación: ${invite.url}`);
                await interaction.followUp({ content: `Mensaje privado enviado a ${user.tag}.`, ephemeral: true });
            } catch (error) {
                console.error(`No se pudo enviar el mensaje a ${user.tag}.`);
                await interaction.followUp({ content: `No se pudo enviar el mensaje a ${user.tag}.`, ephemeral: true });
            }

            // Expulsar al usuario
            await member.kick();
            console.log(`${user.tag} ha sido expulsado.`);
        } else {
            await interaction.editReply({ content: 'No se pudo expulsar al usuario.', ephemeral: true });
        }
    }
});

client.login(token);