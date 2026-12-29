import { Peer } from 'peerjs';

export class Multiplayer {
    constructor(onConnected, onData) {
        this.peer = new Peer();
        this.conn = null;
        this.onConnected = onConnected;
        this.onData = onData;

        this.peer.on('open', (id) => {
            console.log('My peer ID is: ' + id);
            document.getElementById('host-id').innerText = id;
        });

        this.peer.on('connection', (conn) => {
            this.setupConnection(conn);
        });
    }

    setupConnection(conn) {
        this.conn = conn;
        this.conn.on('open', () => {
            console.log('Connected to peer');
            this.onConnected();
        });
        this.conn.on('data', (data) => {
            this.onData(data);
        });
    }

    host() {
        // ID is displayed via 'open' event
    }

    join(id) {
        const conn = this.peer.connect(id);
        this.setupConnection(conn);
    }

    send(data) {
        if (this.conn && this.conn.open) {
            this.conn.send(data);
        }
    }
}
