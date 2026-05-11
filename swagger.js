const swagger = require('swagger-jsdoc')

const options = {
    definition:{
        openapi: "3.0.0",
        info:{
            title: 'splita',
            version: '1.0.0',
            description: 'api documentation for splita'
        },
        servers:[
            {
                url:"http://localhost:4680",
                description: "The hosted route"
            },
            {
                url:"http://localhost:4680",
                description: "Localhost"
            }
        ],
        components:{
            securitySchemes:{
                bearerAuth:{
                    type: "http",
                    scheme: "bearer",
                    bearerFormat: "JWT"
                }
            }
        }
    },
    apis:[
        "./docs/user.yaml","./docs/group.yaml"
    ]
}
module.exports = swagger(options)