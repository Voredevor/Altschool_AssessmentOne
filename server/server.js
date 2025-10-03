const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = 3000; 

const server = http.createServer( ( req, res) => {

    // Delivering the Html Files 
    if ( req.method === 'GET' && req.url.endsWith('.html')){
        const filePath = path.join( __dirname, "views", path.basename(req.url) );
        fs.readFile(filePath, (err, data) => {

            if ( err ) {

                // Deliver 404 Page if File is not found
                fs.readFile(path.join( __dirname, "views", "404.html"), ( err404, data404) => {
                    res.writeHead(404, { "content-type" : "text/html" })
                    res.end( data404 || "404 NOT FOUND" );
                });
            } else {
                res.writeHead(200, { "content-type" : "text/html" });
                res.end(data);
            }
        });
        
        return;
    }

    // ... THE API ROUTES GOES HERE... // 
    res.writeHead( 404, { "content-type" : "application/json" });
    res.end(JSON.stringify({ success: false, message: "Route not Found" }));
});


// ...SERVER STARTS LISTENING ON PORT... 
server.listen( PORT, () => {
    console.log(`Server is listening on port: http://localhost:${PORT}`);
});


