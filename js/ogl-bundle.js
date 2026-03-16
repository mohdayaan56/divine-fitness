/**
 * OGL UMD Wrapper for threads effect
 * This creates a global OGL object from ES module exports
 */
(function (global) {
    'use strict';

    // OGL Core Classes
    class Vec2 extends Array {
        constructor(x = 0, y = x) {
            super(x, y);
            return this;
        }
        get x() { return this[0]; }
        get y() { return this[1]; }
        set x(v) { this[0] = v; }
        set y(v) { this[1] = v; }
        set(x, y = x) {
            if (x.length) return this.copy(x);
            this[0] = x;
            this[1] = y;
            return this;
        }
        copy(v) {
            this[0] = v[0];
            this[1] = v[1];
            return this;
        }
        add(va, vb) {
            if (vb) {
                this[0] = va[0] + vb[0];
                this[1] = va[1] + vb[1];
                return this;
            }
            this[0] += va[0];
            this[1] += va[1];
            return this;
        }
        sub(va, vb) {
            if (vb) {
                this[0] = va[0] - vb[0];
                this[1] = va[1] - vb[1];
                return this;
            }
            this[0] -= va[0];
            this[1] -= va[1];
            return this;
        }
        multiply(v) {
            if (v.length) {
                this[0] *= v[0];
                this[1] *= v[1];
            } else {
                this[0] *= v;
                this[1] *= v;
            }
            return this;
        }
        divide(v) {
            if (v.length) {
                this[0] /= v[0];
                this[1] /= v[1];
            } else {
                this[0] /= v;
                this[1] /= v;
            }
            return this;
        }
        dot(v) {
            return this[0] * v[0] + this[1] * v[1];
        }
        cross(va, vb) {
            const x = va[0], y = va[1];
            const vx = vb[0], vy = vb[1];
            return x * vy - y * vx;
        }
        lengthSq() {
            return this[0] ** 2 + this[1] ** 2;
        }
        length() {
            return Math.sqrt(this.lengthSq());
        }
        normalize() {
            let len = this.length();
            if (len > 0) {
                this[0] /= len;
                this[1] /= len;
            }
            return this;
        }
        distance(v) {
            if (!v) v = [0, 0];
            return Math.hypot(this[0] - v[0], this[1] - v[1]);
        }
    }

    class Vec3 extends Array {
        constructor(x = 0, y = x, z = x) {
            super(x, y, z);
            return this;
        }
        get x() { return this[0]; }
        get y() { return this[1]; }
        get z() { return this[2]; }
        set x(v) { this[0] = v; }
        set y(v) { this[1] = v; }
        set z(v) { this[2] = v; }
        set(x, y, z = x) {
            if (x.length) return this.copy(x);
            this[0] = x;
            this[1] = y;
            this[2] = z;
            return this;
        }
        copy(v) {
            this[0] = v[0];
            this[1] = v[1];
            this[2] = v[2];
            return this;
        }
    }

    // Minimal Renderer
    class Renderer {
        constructor({ canvas, width, height, dpr = 1, alpha = true, antialias = true, premultipliedAlpha = true }) {
            this.gl = canvas.getContext('webgl2', {
                alpha,
                antialias,
                premultipliedAlpha
            }) || canvas.getContext('webgl', {
                alpha,
                antialias,
                premultipliedAlpha
            });

            this.dpr = dpr;
            this.width = width;
            this.height = height;
            this.setSize(width, height);
        }

        setSize(width, height) {
            this.width = width;
            this.height = height;
            this.gl.canvas.width = width * this.dpr;
            this.gl.canvas.height = height * this.dpr;
            this.gl.canvas.style.width = `${width}px`;
            this.gl.canvas.style.height = `${height}px`;
            this.gl.viewport(0, 0, this.gl.canvas.width, this.gl.canvas.height);
        }

        render({ scene, camera }) {
            const gl = this.gl;
            gl.clearColor(0, 0, 0, 0);
            gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

            if (scene && scene.children) {
                scene.children.forEach(child => {
                    if (child.draw) child.draw({ camera });
                });
            }
        }
    }

    // Minimal Geometry
    class Geometry {
        constructor(gl, attributes = {}) {
            this.gl = gl;
            this.attributes = attributes;
            this.VAOs = new Map();

            for (let key in attributes) {
                const attribute = attributes[key];
                attribute.buffer = gl.createBuffer();
                gl.bindBuffer(gl.ARRAY_BUFFER, attribute.buffer);
                gl.bufferData(gl.ARRAY_BUFFER, attribute.data, gl.STATIC_DRAW);
            }
        }

        remove() {
            for (let key in this.attributes) {
                this.gl.deleteBuffer(this.attributes[key].buffer);
            }
        }
    }

    // Minimal Program
    class Program {
        constructor(gl, { vertex, fragment, uniforms = {} }) {
            this.gl = gl;
            this.uniforms = uniforms;
            this.id = Program.id++;

            const vertexShader = this.createShader(gl.VERTEX_SHADER, vertex);
            const fragmentShader = this.createShader(gl.FRAGMENT_SHADER, fragment);

            this.program = gl.createProgram();
            gl.attachShader(this.program, vertexShader);
            gl.attachShader(this.program, fragmentShader);
            gl.linkProgram(this.program);

            if (!gl.getProgramParameter(this.program, gl.LINK_STATUS)) {
                console.error('Program link error:', gl.getProgramInfoLog(this.program));
            }

            gl.deleteShader(vertexShader);
            gl.deleteShader(fragmentShader);

            this.uniformLocations = {};
            for (let name in uniforms) {
                this.uniformLocations[name] = gl.getUniformLocation(this.program, name);
            }
        }

        createShader(type, source) {
            const gl = this.gl;
            const shader = gl.createShader(type);
            gl.shaderSource(shader, source);
            gl.compileShader(shader);

            if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
                console.error('Shader compile error:', gl.getShaderInfoLog(shader));
                gl.deleteShader(shader);
                return null;
            }

            return shader;
        }

        setUniform(name, value) {
            const gl = this.gl;
            const location = this.uniformLocations[name];
            if (!location) return;

            if (typeof value === 'number') {
                gl.uniform1f(location, value);
            } else if (value instanceof Float32Array) {
                if (value.length === 2) gl.uniform2fv(location, value);
                else if (value.length === 3) gl.uniform3fv(location, value);
                else if (value.length === 4) gl.uniform4fv(location, value);
            } else if (value.length === 2) {
                gl.uniform2f(location, value[0], value[1]);
            } else if (value.length === 3) {
                gl.uniform3f(location, value[0], value[1], value[2]);
            } else if (value.length === 4) {
                gl.uniform4f(location, value[0], value[1], value[2], value[3]);
            }
        }
    }

    Program.id = 0;

    // Minimal Mesh
    class Mesh {
        constructor(gl, { geometry, program }) {
            this.gl = gl;
            this.geometry = geometry;
            this.program = program;
            this.mode = gl.TRIANGLES;
        }

        draw({ camera }) {
            const gl = this.gl;
            gl.useProgram(this.program.program);

            // Set uniforms
            for (let name in this.program.uniforms) {
                const uniform = this.program.uniforms[name];
                this.program.setUniform(name, uniform.value);
            }

            // Bind attributes
            for (let key in this.geometry.attributes) {
                const attr = this.geometry.attributes[key];
                const location = gl.getAttribLocation(this.program.program, key);
                if (location === -1) continue;

                gl.bindBuffer(gl.ARRAY_BUFFER, attr.buffer);
                gl.enableVertexAttribArray(location);
                gl.vertexAttribPointer(location, attr.size, gl.FLOAT, false, 0, 0);
            }

            // Draw
            const count = this.geometry.attributes.position.data.length / this.geometry.attributes.position.size;
            gl.drawArrays(this.mode, 0, count);
        }
    }

    // Minimal Transform (Scene node)
    class Transform {
        constructor() {
            this.children = [];
        }

        addChild(child) {
            this.children.push(child);
        }

        removeChild(child) {
            const index = this.children.indexOf(child);
            if (index > -1) {
                this.children.splice(index, 1);
            }
        }
    }

    // Triangle Geometry (fullscreen quad for shader effects)
    class Triangle {
        constructor(gl) {
            this.gl = gl;
            const position = new Float32Array([-1, -1, 3, -1, -1, 3]);
            const uv = new Float32Array([0, 0, 2, 0, 0, 2]);

            this.attributes = {
                position: { size: 2, data: position, buffer: null },
                uv: { size: 2, data: uv, buffer: null }
            };

            this.VAOs = new Map();

            for (let key in this.attributes) {
                const attribute = this.attributes[key];
                attribute.buffer = gl.createBuffer();
                gl.bindBuffer(gl.ARRAY_BUFFER, attribute.buffer);
                gl.bufferData(gl.ARRAY_BUFFER, attribute.data, gl.STATIC_DRAW);
            }
        }

        remove() {
            for (let key in this.attributes) {
                this.gl.deleteBuffer(this.attributes[key].buffer);
            }
        }
    }

    // Color class (actually just Vec3)
    class Color extends Vec3 {
        constructor(r = 0, g = r, b = r) {
            super(r, g, b);
        }
    }

    // Export to global
    global.OGL = {
        Renderer,
        Geometry,
        Program,
        Mesh,
        Transform,
        Triangle,
        Color,
        Vec2,
        Vec3
    };

    console.log('OGL UMD Bundle loaded successfully');

})(typeof window !== 'undefined' ? window : this);
