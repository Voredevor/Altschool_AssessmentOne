const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = 3000; 

// ... Functions needed to read and Write Items...
function getItems() {
    const data = fs.readFileSync(path.join( __dirname, "db", "items.json" ), "utf-8");
    return JSON.parse(data);
};

function saveItems(Items) {
    fs.writeFileSync( path.join( __dirname, "db", "items.json"), JSON.stringify( Items, null, 4));
}

const server = http.createServer(( req, res ) => {
    // ... Serving the HTML FILES... 
    if( req.method === "GET" && req.url.endsWith(".html")) {
        const fileName = req.url.replace("/", "");
        const filePath = path.join( __dirname, "views", fileName);

        fs.readFile(filePath, ( err, data ) => {
            if (err) {
                // ...Show 404Page... 
                fs.readFile(path.join( __dirname, "views", "404.html"), ( err40, data404) => {
                    res.writeHead(404, { "content-type" : "text/html" });
                    res.end(data404 || "404 NOT FOUND");
                });
            } else {
                res.writeHead( 200, { "content-type" : "text/html" }); 
            }
        }); 
        return; 
    }

    // ..GETTING ALL ITEMS... 
    if (req.method === "GET" && req.url === "/api/items") {
        const items = getItems(); 
        res.writeHead( 200, { "content-type" : "application/json" }); 
        res.end(JSON.stringify({ success: true, data: items }));
        return;
    }

    // ...GETTING ONE ITEM BY ID...
    if (req.method === "GET" && req.url.startsWith('/api/items/')) {
        const id = parseInt(req.url.split('/')[3]);
        const items = getItems(); 
        const item = items.find(i => i.id === id);

        if (item) {
            res.writeHead(200, { "content-type" : "application/json" });
            res.end(JSON.stringify({ success: true, data: item }));
        } else {
            res.writeHead( 404, { "content-type" : "application/json" });
            res.end(JSON.stringify({ success: false, message: "Item not found" }));
        }
        return;
    }
    
    // ...CREATING A NEW ITEM... 
    if (req.method === "POST" && req.url === "/api/items" ) {
        let body = "";
        req.on( "data", chunk => { body += chunk });
        req.on( "end", () => {
            const items = getItems(); 
            const newItem = JSON.parse(body);
            newItem.id = items.length ?  items[ items.length - 1 ].id + 1 : 1;
            items.push(newItem);
            saveItems(items);

            res.writeHead( 201, { "content-type" : "application/json" });
            res.end(JSON.stringify({ success: true, data: newItem}));
        }); 
        return; 
    }


    // ...UPDATE ITEM... 
    if (req.method === "PUT" && req.url.startsWith("/api/items")) {
        const id = parseInt(req.url.split("/")[3]);
        let body = '';
        req.on( "data", chunk => { body += chunk; });
        req.on("end", () => {
            const items = getItems(); 
            const item = items.find( i => i.id === id);

        if (item) {
            const update = JSON.parse(body); 
            item.name = update.name || item.name; 
            item.price = update.price || item.price; 
            item.size = update.size || item.size; 
            saveItems(items);

            res.writeHead( 200, { "content-type" : "application/json" });
            res.end(JSON.stringify({ success: true, data: item }));
        } else {
            res.writeHead( 400, { "content-type" : "application/json" });
            res.end(JSON.stringify({ success: false, message: "ITEM NOT FOUND" }));
        }
        });
        return;
    }

    // ...DELETING ITEM... 
    if (req.method === "DELETE" && req.url.startsWith("/api/items")) {
        const id = parseInt(req.url.split("/")[3]);
        const items = getItems()
        const index = items.findIndex( i => i.id === id); 

        if (index != -1 ) {
            const deleted = items.splice(index, 1)[0];
            saveItems(items); 

            res.writeHead(200, { "content-type" : "application/json" });
            res.end(JSON.stringify({ success: false, message: "ITEM NOT FOUND" }));
        }
        return; 
    }

    // ...NOT FOUND... // 
    res.writeHead( 404, { "content-type" : "application/json" });
    res.end(JSON.stringify({ success: false, message: "ROUTE NOT FOUND" }));
});

server.listen(PORT, () => {
    console.log(` Server is running at Port http://localhost:${PORT}`);
});

