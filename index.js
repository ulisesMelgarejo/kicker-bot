const { Client, GatewayIntentBits, SlashCommandBuilder } = require('discord.js');
require('dotenv').config();

const token = process.env.TOKEN;

const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMembers] });

client.once('ready', () => {
    console.log(`Logged in as ${client.user.tag}`);

    const ping = new SlashCommandBuilder()
        .setName('ping')
        .setDescription('Replies with Pong!');

    const historia = new SlashCommandBuilder()
        .setName('historia')
        .setDescription('Cuenta la historia resumida de SOM');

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
        await interaction.reply({ content: 'Historia de la Comunidad SOM. En marzo de 2024, varios miembros del clan IFT decidimos formar nuestro propio grupo, al que llamamos SIKRI (la división de Sikarios), tras algunos conflictos en la comunidad de Squad conocida como LATAMSQUAD. Esta decisión generó ciertos dramas en la comunidad, y eventualmente el líder del clan optó por movernos a MSL (Magic Squad Latam), la comunidad contraria a LATAMSQUAD. A finales de mayo, el líder Teniente dejó SIKRI, pasando el liderazgo a Bishop_Tadeus, Malarkey, Draikon, Clonshy y Likanss. Poco después, logramos resolver las tensiones con LATAMSQUAD. Sin embargo, empezamos a notar que SIKRI crecía rápidamente pero tenía poca actividad, y además muchos de sus miembros habían dejado de jugar Squad. A esto se sumaron algunos conflictos y prejuicios asociados al nombre del clan. Para abordar estos problemas, el 9 de agosto se fundó SOM, una iniciativa de Malarkey con el apoyo de Bishop_Tadeus y Draikon. SOM nació con la idea de ser una comunidad sana, libre de conflictos con otros clanes y abierta a quienes quieran jugar sin mayores exigencias, más allá de las normas básicas de convivencia. Este enfoque permite que los miembros de SOM puedan pertenecer a otros clanes si lo desean, mientras mantienen el tag de SOM como su identidad para seguir disfrutando de Squad', ephemeral: true });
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

            // Crear una invitación al servidor con una duración de 7 días
            const invite = await interaction.guild.invites.create(interaction.channel.id, {
                maxAge: 604800, // 7 días en segundos
                maxUses: 1
            });

            // Enviar un mensaje privado al usuario con la invitación
            try {
                await user.send(`Has sido expulsado del servidor de SOM por inactividad de más de 60 días, pero puedes volver usando esta invitación: ${invite.url}`);
                await interaction.followUp({ content: `Mensaje privado enviado a ${user.tag}.`, ephemeral: true });
            } catch (error) {
                console.error(`No se pudo enviar el mensaje a ${user.tag}.`);
                await interaction.followUp({ content: `No se pudo enviar el mensaje a ${user.tag}.`, ephemeral: true });
            }

            // Expulsar al usuario
            await member.kick();
            await interaction.followUp({ content: `${user.tag} ha sido expulsado.`, ephemeral: true });
        } else {
            await interaction.reply({ content: 'No se pudo expulsar al usuario.', ephemeral: true });
        }
    }
});

client.login(token);