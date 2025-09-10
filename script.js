var juego = new Phaser.Game(370, 600, Phaser.CANVAS, 'bloque_juego');
var fondoJuego;
var personaje;
var teclaDerecha;
var teclaIzquierda;
var enemigos;
var balas;
var tiempoBala = 0;
var botonDisparo;
var nivel = 1;

// Estado de inicio
var estadoInicio = {
    preload: function() {
        juego.load.image('fondo', 'img/bg2.png');
    },
    create: function() {
        fondoJuego = juego.add.tileSprite(0, 0, 370, 600, 'fondo');
        var style = { font: "24px Arial", fill: "#fff", align: "center" };
        var texto = juego.add.text(juego.world.centerX, juego.world.centerY,
            "PRESIONE CUALQUIER TECLA\nPARA EMPEZAR", style);
        texto.anchor.setTo(0.5);

        // Texto con tu nombre abajo al centro
        var styleNombre = { font: "20px Arial", fill: "#fff", align: "center" };
        var textoNombre = juego.add.text(juego.world.centerX, juego.world.height - 40,
            "LUIS PAZ", styleNombre);
        textoNombre.anchor.setTo(0.5);

        // Espera cualquier tecla
        juego.input.keyboard.onDownCallback = function () {
            juego.input.keyboard.onDownCallback = null;
            juego.state.start('principal');
        };
    }
};

var estadoPrincipal = {
    preload: function () {
        juego.load.image('fondo', 'img/bg2.png');
        juego.load.spritesheet('animacion', 'img/1.png', 256, 256); // Asegúrate que el archivo y tamaño son correctos
        juego.load.spritesheet('enemigo', 'img/nave.png');
        juego.load.image('laser', 'img/laser.png');
        juego.load.audio('sonidoDisparo', 'sounds/laser.mp3');
        juego.load.audio('sonidoExplosion', 'sounds/explosion.mp3');
    },
    create: function () {
        fondoJuego = juego.add.tileSprite(0, 0, 370, 600, 'fondo');
        personaje = juego.add.sprite(80, 380, 'animacion');
        personaje.animations.add('movimiento', [0, 1, 2, 3], 10, true);

        this.sonidoDisparo = juego.add.audio('sonidoDisparo');
        this.sonidoExplosion = juego.add.audio('sonidoExplosion');

        teclaDerecha = juego.input.keyboard.addKey(Phaser.Keyboard.RIGHT);
        teclaIzquierda = juego.input.keyboard.addKey(Phaser.Keyboard.LEFT);
        botonDisparo = juego.input.keyboard.addKey(Phaser.Keyboard.SPACEBAR);

        nivel = 1;
        this.crearEnemigos();

        balas = juego.add.group();
        balas.enableBody = true;
        balas.physicsBodyType = Phaser.Physics.ARCADE;
        balas.createMultiple(20, 'laser');
        balas.setAll('anchor.x', 0.5);
        balas.setAll('anchor.y', 1);
        balas.setAll('outOfBoundsKill', true);
        balas.setAll('checkWorldBounds', true);
    },
    crearEnemigos: function () {
        if (enemigos) enemigos.destroy();
        enemigos = juego.add.group();
        enemigos.enableBody = true;
        enemigos.physicsBodyType = Phaser.Physics.ARCADE;

        if (nivel === 1) {
            // 3 filas x 3 columnas = 9 naves
            for (var y = 0; y < 3; y++) {
                for (var x = 0; x < 3; x++) {
                    var enemig = enemigos.create(x * 50, y * 50, 'enemigo');
                    enemig.anchor.setTo(0.5);
                }
            }
            enemigos.x = 100;
            enemigos.y = 150;
            this.animacionEnemigos = juego.add.tween(enemigos).to(
                { x: 200 },
                1000, Phaser.Easing.Linear.None, true, 0, 1000, true
            );
        } else if (nivel === 2) {
            // 3 filas x 4 columnas = 12 naves
            for (var y = 0; y < 3; y++) {
                for (var x = 0; x < 4; x++) {
                    var enemig = enemigos.create(x * 50, y * 50, 'enemigo');
                    enemig.anchor.setTo(0.5);
                }
            }
            enemigos.x = 60;
            enemigos.y = 120;
            this.animacionEnemigos = juego.add.tween(enemigos).to(
                { x: 220 },
                500, Phaser.Easing.Linear.None, true, 0, 1000, true // Más rápido
            );
        }
    },
    update: function () {
        fondoJuego.tilePosition.x -= 1;
        if (teclaDerecha.isDown) {
            personaje.x++;
            personaje.animations.play('movimiento');
        } else if (teclaIzquierda.isDown) {
            personaje.x--;
            personaje.animations.play('movimiento');
        }
        if (botonDisparo.isDown) {
            this.disparar();
        }
        juego.physics.arcade.overlap(balas, enemigos, this.colision, null, this);
    },
    disparar: function () {
        if (juego.time.now > tiempoBala) {
            var bala = balas.getFirstExists(false);
            if (bala) {
                bala.reset(personaje.x + personaje.width / 2, personaje.y);
                bala.body.velocity.y = -400;
                tiempoBala = juego.time.now + 300;
                this.sonidoDisparo.play();
            }
        }
    },
    colision: function (bala, enemigo) {
        bala.kill();
        enemigo.kill();
        this.sonidoExplosion.play();

        if (enemigos.countLiving() === 0) {
            if (nivel === 1) {
                nivel = 2;
                var styleNivel = { font: "24px Arial", fill: "#fff", align: "center" };
                var textoNivel = juego.add.text(juego.world.centerX, juego.world.centerY,
                    "¡NIVEL 2!\nMás enemigos y más rápidos", styleNivel);
                textoNivel.anchor.setTo(0.5);
                var self = this;
                juego.time.events.add(Phaser.Timer.SECOND * 2, function () {
                    textoNivel.destroy();
                    self.crearEnemigos();
                }, this);
            } else {
                var styleGanar = { font: "28px Arial", fill: "#fff", align: "center" };
                var textoGanar = juego.add.text(juego.world.centerX, juego.world.centerY,
                    "¡FELICITACIONES LUIS PAZ,\nJUEGO FINALIZADO!", styleGanar);
                textoGanar.anchor.setTo(0.5);
                juego.paused = true;
            }
        }
    }
};

juego.state.add('inicio', estadoInicio);
juego.state.add('principal', estadoPrincipal);
juego.state.start('inicio');