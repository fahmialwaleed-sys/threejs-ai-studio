import { McpServer } from "@modelcontextprotocol/server";
import { createMcpHandler } from "agents/mcp/server";
import { z } from "zod";

function createServer() {
  const server = new McpServer({
    name: "threejs-ai-studio",
    version: "1.0.0"
  });

  server.registerTool(
    "create_3d_scene",
    {
      description: "Create an animated 3D scene using Three.js.",
      inputSchema: {
        scene: z.enum(["city", "forest", "room"]).default("city"),
        mood: z.string().default("cinematic sunset")
      }
    },
    async ({ scene, mood }) => {
      const html = `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Three.js AI Studio</title>
<style>
body{margin:0;overflow:hidden;background:#111;color:white;font-family:Arial}
#info{position:absolute;top:15px;left:15px;padding:12px;background:#0009;border-radius:8px}
</style>
</head>
<body>
<div id="info">Scene: ${scene}<br>Mood: ${mood.replace(/[<>&"]/g, "")}</div>
<script type="module">
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x182438);
scene.fog = new THREE.Fog(0x182438, 10, 60);

const camera = new THREE.PerspectiveCamera(60, innerWidth/innerHeight, 0.1, 100);
camera.position.set(8, 7, 12);
camera.lookAt(0, 0, 0);

const renderer = new THREE.WebGLRenderer({antialias:true});
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
document.body.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xffffff, 0x445566, 2));
const light = new THREE.DirectionalLight(0xffffff, 3);
light.position.set(5, 10, 5);
scene.add(light);

const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(60,60),
  new THREE.MeshStandardMaterial({color:0x303943})
);
ground.rotation.x = -Math.PI/2;
ground.position.y = -0.05;
scene.add(ground);

const group = new THREE.Group();
scene.add(group);

if ("${scene}" === "forest") {
  for(let i=0;i<35;i++){
    const x=(Math.random()-.5)*24;
    const z=(Math.random()-.5)*24;
    const trunk=new THREE.Mesh(
      new THREE.CylinderGeometry(.15,.22,1.5,8),
      new THREE.MeshStandardMaterial({color:0x68452c})
    );
    trunk.position.set(x,.75,z);
    group.add(trunk);
    const leaves=new THREE.Mesh(
      new THREE.ConeGeometry(1.1,3,8),
      new THREE.MeshStandardMaterial({color:0x176b39})
    );
    leaves.position.set(x,2.8,z);
    group.add(leaves);
  }
} else if ("${scene}" === "room") {
  const wallMat=new THREE.MeshStandardMaterial({color:0x8995a5});
  const wall=new THREE.Mesh(new THREE.BoxGeometry(12,6,.3),wallMat);
  wall.position.set(0,3,-5);
  group.add(wall);
  const table=new THREE.Mesh(
    new THREE.BoxGeometry(4,.3,2),
    new THREE.MeshStandardMaterial({color:0x75452b})
  );
  table.position.y=1.5;
  group.add(table);
} else {
  for(let i=0;i<35;i++){
    const h=2+Math.random()*9;
    const building=new THREE.Mesh(
      new THREE.BoxGeometry(1.5,h,1.5),
      new THREE.MeshStandardMaterial({color:0x536b88})
    );
    building.position.set(
      (Math.random()-.5)*22,
      h/2,
      (Math.random()-.5)*22
    );
    group.add(building);
  }
}

function animate(){
  requestAnimationFrame(animate);
  group.rotation.y += 0.001;
  renderer.render(scene,camera);
}
animate();

addEventListener("resize",()=>{
  camera.aspect=innerWidth/innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth,innerHeight);
});
</script>
</body>
</html>`;

      return {
        content: [{ type: "text", text: html }]
      };
    }
  );

  return server;
}

const handler = createMcpHandler(createServer);

export default {
  fetch(request, env, ctx) {
    return handler(request, env, ctx);
  }
};
