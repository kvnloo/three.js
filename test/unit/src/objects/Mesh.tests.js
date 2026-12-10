import { Object3D } from '../../../../src/core/Object3D.js';
import { Mesh } from '../../../../src/objects/Mesh.js';
import { Raycaster } from '../../../../src/core/Raycaster.js';
import { PlaneGeometry } from '../../../../src/geometries/PlaneGeometry.js';
import { BoxGeometry } from '../../../../src/geometries/BoxGeometry.js';
import { MeshBasicMaterial } from '../../../../src/materials/MeshBasicMaterial.js';
import { Vector2 } from '../../../../src/math/Vector2.js';
import { Vector3 } from '../../../../src/math/Vector3.js';
import { Vector4 } from '../../../../src/math/Vector4.js';
import { BufferGeometry } from '../../../../src/core/BufferGeometry.js';
import { Float32BufferAttribute } from '../../../../src/core/BufferAttribute.js';
import { DoubleSide } from '../../../../src/constants.js';
import { Material } from '../../../../src/materials/Material.js';

export default QUnit.module( 'Objects', () => {

	QUnit.module( 'Mesh', () => {

		// INHERITANCE
		QUnit.test( 'Extending', ( assert ) => {

			const mesh = new Mesh();
			assert.strictEqual(
				mesh instanceof Object3D, true,
				'Mesh extends from Object3D'
			);

		} );

		// INSTANCING
		QUnit.test( 'Instancing', ( assert ) => {

			const object = new Mesh();
			assert.ok( object, 'Can instantiate a Mesh.' );

		} );

		// PROPERTIES
		QUnit.test( 'type', ( assert ) => {

			const object = new Mesh();
			assert.ok(
				object.type === 'Mesh',
				'Mesh.type should be Mesh'
			);

		} );

		// PUBLIC
		QUnit.test( 'isMesh', ( assert ) => {

			const object = new Mesh();
			assert.ok(
				object.isMesh,
				'Mesh.isMesh should be true'
			);

		} );

		QUnit.test( 'copy/material', ( assert ) => {

			// Material arrays are cloned
			const mesh1 = new Mesh();
			mesh1.material = [ new Material() ];

			const copy1 = mesh1.clone();
			assert.notStrictEqual( mesh1.material, copy1.material );

			// Non arrays are not cloned
			const mesh2 = new Mesh();
			mesh1.material = new Material();
			const copy2 = mesh2.clone();
			assert.strictEqual( mesh2.material, copy2.material );

		} );

		QUnit.test( 'getVertexAttribute', ( assert ) => {

			const base = {
				normal: [ 0, 0, 1, 0, 1, 0 ],
				uv: [ 0, 0, 1, 1 ],
				color: [ 1, 0, 0, 1, 0, 1, 0, 1 ]
			};
			const deltas = {
				normal: [[ 1, 0, 0, 0, 0, 1 ], [ 0, 1, 0, 1, 0, 0 ]],
				uv: [[ 0.5, 0, 0, 0.5 ], [ 0, 1, 1, 0 ]],
				color: [[ 0, 1, 0, 0, 0, 0, 1, 0 ], [ 0, 0, 0, - 1, 0, 0, 0, - 1 ]]
			};
			const itemSizes = { normal: 3, uv: 2, color: 4 };

			const createMesh = ( relative ) => {

				const geometry = new BufferGeometry();
				geometry.setAttribute( 'position', new Float32BufferAttribute( [ 0, 0, 0, 1, 0, 0 ], 3 ) );
				geometry.morphTargetsRelative = relative;

				for ( const name in base ) {

					const size = itemSizes[ name ];
					geometry.setAttribute( name, new Float32BufferAttribute( base[ name ], size ) );
					geometry.morphAttributes[ name ] = deltas[ name ].map( ( delta ) => {

						return new Float32BufferAttribute( relative ? delta : delta.map( ( v, i ) => v + base[ name ][ i ] ), size );

					} );

				}

				geometry.morphAttributes.position = [ new Float32BufferAttribute( relative ? [ 0, 1, 0, 0, 1, 0 ] : [ 0, 1, 0, 1, 1, 0 ], 3 ) ];

				const mesh = new Mesh( geometry );
				mesh.updateMorphTargets();
				mesh.morphTargetInfluences[ 0 ] = 0.5;
				mesh.morphTargetInfluences[ 1 ] = 0.25;
				return mesh;

			};

			for ( const relative of [ true, false ] ) {

				const mode = relative ? 'relative' : 'absolute';
				const mesh = createMesh( relative );

				let result = mesh.getVertexAttribute( 'normal', 1, new Vector3() );
				assert.deepEqual( result.toArray(), [ 0.25, 1, 0.5 ], 'normal, ' + mode );

				result = mesh.getVertexAttribute( 'uv', 1, new Vector2() );
				assert.deepEqual( result.toArray(), [ 1.25, 1.25 ], 'uv, ' + mode );

				result = mesh.getVertexAttribute( 'color', 1, new Vector4() );
				assert.deepEqual( result.toArray(), [ 0, 1, 0.5, 0.75 ], 'color, ' + mode );

				const position = mesh.getVertexAttribute( 'position', 1, new Vector3() );
				assert.deepEqual( position.toArray(), mesh.getVertexPosition( 1, new Vector3() ).toArray(), 'position matches getVertexPosition, ' + mode );

				mesh.morphTargetInfluences.fill( 0 );
				result = mesh.getVertexAttribute( 'normal', 1, new Vector3() );
				assert.deepEqual( result.toArray(), [ 0, 1, 0 ], 'zero influences return the base value, ' + mode );

			}

			const plain = new Mesh( createMesh( true ).geometry );
			assert.deepEqual( plain.getVertexAttribute( 'normal', 1, new Vector3() ).toArray(), [ 0, 1, 0 ], 'no morphTargetInfluences' );

		} );

		QUnit.todo( 'raycast', ( assert ) => {

			const geometry = new PlaneGeometry();
			const material = new MeshBasicMaterial();

			const mesh = new Mesh( geometry, material );

			const raycaster = new Raycaster();
			raycaster.ray.origin.set( 0.25, 0.25, 1 );
			raycaster.ray.direction.set( 0, 0, - 1 );

			const intersections = [];

			mesh.raycast( raycaster, intersections );

			const intersection = intersections[ 0 ];

			assert.equal( intersection.object, mesh, 'intersection object' );
			assert.equal( intersection.distance, 1, 'intersection distance' );
			assert.equal( intersection.faceIndex, 1, 'intersection face index' );
			assert.deepEqual( intersection.face, { a: 0, b: 2, c: 1 }, 'intersection vertex indices' );
			assert.deepEqual( intersection.point, new Vector3( 0.25, 0.25, 0 ), 'intersection point' );
			assert.deepEqual( intersection.uv, new Vector2( 0.75, 0.75 ), 'intersection uv' );

		} );

		QUnit.test( 'raycast/range', ( assert ) => {

			const geometry = new BoxGeometry( 1, 1, 1 );
			const material = new MeshBasicMaterial( { side: DoubleSide } );
			const mesh = new Mesh( geometry, material );
			const raycaster = new Raycaster();
			const intersections = [];

			raycaster.ray.origin.set( 0, 0, 0 );
			raycaster.ray.direction.set( 1, 0, 0 );
			raycaster.near = 100;
			raycaster.far = 200;

			mesh.matrixWorld.identity();
			mesh.position.setX( 150 );
			mesh.updateMatrixWorld( true );
			intersections.length = 0;
			mesh.raycast( raycaster, intersections );
			assert.ok( intersections.length > 0, 'bounding sphere between near and far' );

			mesh.matrixWorld.identity();
			mesh.position.setX( raycaster.near );
			mesh.updateMatrixWorld( true );
			intersections.length = 0;
			mesh.raycast( raycaster, intersections );
			assert.ok( intersections.length > 0, 'bounding sphere across near' );

			mesh.matrixWorld.identity();
			mesh.position.setX( raycaster.far );
			mesh.updateMatrixWorld( true );
			intersections.length = 0;
			mesh.raycast( raycaster, intersections );
			assert.ok( intersections.length > 0, 'bounding sphere across far' );

			mesh.matrixWorld.identity();
			mesh.position.setX( 150 );
			mesh.scale.setY( 9999 );
			mesh.updateMatrixWorld( true );
			intersections.length = 0;
			mesh.raycast( raycaster, intersections );
			assert.ok( intersections.length > 0, 'bounding sphere across near and far' );

			mesh.matrixWorld.identity();
			mesh.position.setX( - 9999 );
			mesh.updateMatrixWorld( true );
			intersections.length = 0;
			mesh.raycast( raycaster, intersections );
			assert.ok( intersections.length === 0, 'bounding sphere behind near' );

			mesh.matrixWorld.identity();
			mesh.position.setX( 9999 );
			mesh.updateMatrixWorld( true );
			intersections.length = 0;
			mesh.raycast( raycaster, intersections );
			assert.ok( intersections.length === 0, 'bounding sphere beyond far' );

		} );

	} );

} );
